<?php

namespace App\Services;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\EntryServiceContract;
use App\Contracts\Services\PrintStatusServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\CaptionData;
use App\DataTransferObjects\Input\CorrectedPhotoNumberData;
use App\DataTransferObjects\Input\CreateEntriesData;
use App\DataTransferObjects\Input\EntryEditorData;
use App\DataTransferObjects\Input\EntryFieldsData;
use App\DataTransferObjects\Input\UpdateEntryData;
use App\DataTransferObjects\Output\EditedEntryData;
use App\DataTransferObjects\Output\EditedPhotoNumberData;
use App\Enums\CaptionMode;
use App\Enums\EntryEditWindow;
use App\Enums\PrintStatus;
use App\Events\EntryCreated;
use App\Events\EntryUpdated;
use App\Exceptions\EditTimeOverException;
use App\Exceptions\EntryChangedException;
use App\Exceptions\PhotoNumberOfAnotherEntryException;
use App\Exceptions\TooManyPhotoNumbersException;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Navigation\Navigation;
use App\Services\Concerns\ChecksEditTime;
use App\Services\Concerns\RunsInTransactions;
use App\Services\Concerns\SavesPhotoNumbers;
use App\Services\Concerns\ShowsPrintStatus;
use App\Services\Concerns\ShowsTimeEntered;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Config\Repository as Config;

class EntryService implements EntryServiceContract
{
    use ChecksEditTime, RunsInTransactions, SavesPhotoNumbers, ShowsPrintStatus, ShowsTimeEntered;

    public function __construct(
        private readonly EntryRepositoryContract $entries,
        private readonly PhotoNumberRepositoryContract $photoNumbers,
        private readonly ActivityLogServiceContract $activities,
        private readonly PrintStatusServiceContract $printStatuses,
        private readonly Navigation $navigation,
        private readonly Config $config,
    ) {}

    public function create(CreateEntriesData $data): array
    {
        return $this->transaction(function () use ($data): array {
            $photosExpected = $data->mode === CaptionMode::Same ? $data->photos : 1;

            $ids = array_map(
                fn (CaptionData $caption): int => $this->createEntry($caption, $photosExpected, $data->createdBy),
                $data->captions,
            );

            $this->broadcastAfterCommit(new EntryCreated($ids));

            return $ids;
        });
    }

    public function forEditing(int $id, EntryEditorData $editor): EditedEntryData
    {
        $entry = $this->entries->getForEditing($id);
        $timezone = $this->config->string('app.display_timezone');
        $entered = $this->timeEntered($entry, CarbonImmutable::now($timezone));
        $canEditData = $this->canEditData($entry, $editor);
        [$window, $openSince] = $this->window($entry, $editor);

        return new EditedEntryData(
            id: $entry->id,
            name: $entry->name,
            extra1: $entry->extra_1,
            extra2: $entry->extra_2,
            mobile: $editor->seesMobile ? $entry->mobile : null,
            date: $entered['date'],
            time: $entered['time'],
            isToday: $entered['isToday'],
            isYesterday: $entered['isYesterday'],
            isThisYear: $entered['isThisYear'],
            enteredBy: $entry->creator->name ?? '',
            enteredOnTablet: $entry->creator !== null && $this->navigation->isTabletOnly($entry->creator),
            photoNumbers: array_values($entry->photoNumbers
                ->sortBy('id')
                ->map(fn (PhotoNumber $number): EditedPhotoNumberData => new EditedPhotoNumberData(
                    id: $number->id,
                    prefix: $number->prefix,
                    number: $number->number,
                    status: $number->print_status,
                    canCorrect: $this->canCorrect($number, $editor),
                ))
                ->all()),
            print: $this->printStatus($entry),
            canEditData: $canEditData,
            canAddNumbers: $this->canAddNumbers($entry, $editor),
            window: $window,
            closesAt: $openSince === null ? null : $this->closesAt($openSince)->setTimezone($timezone)->format('H:i'),
            secondsLeft: $openSince === null ? null : $this->secondsLeft($openSince),
        );
    }

    public function update(UpdateEntryData $data): void
    {
        $this->transaction(function () use ($data): void {
            $entry = $this->entries->getWithPhotoNumbers($data->entryId);

            if ($entry->version !== $data->version) {
                throw new EntryChangedException;
            }

            $this->refuseTooManyPhotoNumbers($entry, $data);

            // Checked before anything is written: what is saved here changes
            // none of the times.
            if ($data->added !== [] && ! $this->canAddNumbers($entry, $data->editor)) {
                throw new EditTimeOverException;
            }

            $savedIds = array_values($entry->photoNumbers->map(fn (PhotoNumber $number): int => $number->id)->all());
            $activities = [
                ...$this->saveFields($entry, $data->fields, $data->editor),
                ...$this->correctPhotoNumbers($entry, $data->corrected, $data->editor),
                ...$this->savePhotoNumbers($entry, $data->added, $data->editor->userId),
            ];

            // Last, on the numbers as they are now: numbers added in this save
            // can complete the entry, and more photos can leave it incomplete.
            $printed = $this->printedPhotos($entry->load('photoNumbers'), $data, $savedIds);

            if ($printed !== null) {
                $activities = [
                    ...$activities,
                    ...$this->printStatuses->setPrinted($entry, $printed, $data->editor->userId),
                ];
            }

            if ($activities === []) {
                return;
            }

            $this->activities->recordMany($activities);
            $this->entries->increaseVersion($entry);
            $this->broadcastAfterCommit(new EntryUpdated($entry->id));
        });
    }

    /**
     * The photos that are printed after this save, with the numbers it added
     * (PRD 02 D2-42); null when it changes no print status.
     *
     * @param  Entry  $entry  With its photo numbers as they are now.
     * @param  list<int>  $savedIds  The photo numbers it had before the save.
     * @return list<int>|null
     */
    private function printedPhotos(Entry $entry, UpdateEntryData $data, array $savedIds): ?array
    {
        // Created in the order sent.
        $added = $entry->photoNumbers->whereNotIn('id', $savedIds)->sortBy('id')->values()
            ->filter(fn (PhotoNumber $number, int $index): bool => $data->added[$index]->printed);

        if ($data->printed === null && $added->isEmpty()) {
            return null;
        }

        // Not sent: the saved photos stay as they are.
        $saved = $data->printed ?? $entry->photoNumbers
            ->where('print_status', PrintStatus::Printed)
            ->map(fn (PhotoNumber $number): int => $number->id)
            ->all();

        return [...$saved, ...$added->map(fn (PhotoNumber $number): int => $number->id)->all()];
    }

    /**
     * What the screen says about the time, and the saved time that its end is
     * counted from (PRD 02 D2-59 b, j – l).
     *
     * @return array{EntryEditWindow, CarbonImmutable|null}
     */
    private function window(Entry $entry, EntryEditorData $editor): array
    {
        if ($editor->editsAny) {
            return [EntryEditWindow::AnyTime, null];
        }

        if ($this->canEditData($entry, $editor)) {
            return [EntryEditWindow::Open, $entry->created_at];
        }

        if (! $editor->editsRecent || $editor->correctsAny) {
            return [EntryEditWindow::NumbersOnly, null];
        }

        // The one that closes first (D2-59 k).
        $first = $entry->photoNumbers
            ->filter(fn (PhotoNumber $number): bool => $this->isOwnInTime($number, $editor))
            ->sortBy('created_at')
            ->first();

        return $first === null
            ? [EntryEditWindow::Closed, null]
            : [EntryEditWindow::OwnNumbers, $first->created_at];
    }

    /**
     * Never fewer photos than photo numbers, with those added in this save
     * (PRD 02 D2-44).
     */
    private function refuseTooManyPhotoNumbers(Entry $entry, UpdateEntryData $data): void
    {
        $alreadyAdded = $entry->photoNumbers->count();

        if (($data->fields->photosExpected ?? $entry->photos_expected) < $alreadyAdded + count($data->added)) {
            throw new TooManyPhotoNumbersException($alreadyAdded);
        }
    }

    /**
     * @return list<ActivityData> The history row, with only the fields that changed (PRD 02 D2-36).
     */
    private function saveFields(Entry $entry, ?EntryFieldsData $fields, EntryEditorData $editor): array
    {
        if ($fields === null) {
            return [];
        }

        $new = [
            'name' => $fields->name,
            'mobile' => $fields->withMobile ? $fields->mobile : $entry->mobile,
            'extra_1' => $fields->extra1,
            'extra_2' => $fields->extra2,
            'photos_expected' => $fields->photosExpected,
        ];
        $old = [
            'name' => $entry->name,
            'mobile' => $entry->mobile,
            'extra_1' => $entry->extra_1,
            'extra_2' => $entry->extra_2,
            'photos_expected' => $entry->photos_expected,
        ];
        $changed = array_filter($new, fn (mixed $value, string $field): bool => $value !== $old[$field], ARRAY_FILTER_USE_BOTH);

        if ($changed === []) {
            return [];
        }

        if (! $this->canEditData($entry, $editor)) {
            throw new EditTimeOverException;
        }

        $this->entries->update(
            $entry,
            name: $new['name'],
            mobile: $new['mobile'],
            extra1: $new['extra_1'],
            extra2: $new['extra_2'],
            photosExpected: $new['photos_expected'],
        );

        return [new ActivityData(
            action: 'entry.edited',
            subject: $entry,
            old: array_intersect_key($old, $changed),
            new: $changed,
        )];
    }

    /**
     * @param  list<CorrectedPhotoNumberData>  $corrected
     * @return list<ActivityData> One history row for each number that changed (PRD 02 D2-36).
     */
    private function correctPhotoNumbers(Entry $entry, array $corrected, EntryEditorData $editor): array
    {
        $activities = [];

        foreach ($corrected as $typed) {
            $photoNumber = $entry->photoNumbers->find($typed->id) ?? throw new PhotoNumberOfAnotherEntryException;

            if ($photoNumber->prefix === $typed->prefix && $photoNumber->number === $typed->number) {
                continue;
            }

            if (! $this->canCorrect($photoNumber, $editor)) {
                throw new EditTimeOverException;
            }

            $old = $photoNumber->full_number;
            $this->photoNumbers->correct($photoNumber, $typed->prefix, $typed->number);

            $activities[] = new ActivityData(
                action: 'photo_number.corrected',
                subject: $entry,
                old: ['full_number' => $old],
                new: ['full_number' => $photoNumber->full_number],
            );
        }

        return $activities;
    }

    private function createEntry(CaptionData $caption, int $photosExpected, int $createdBy): int
    {
        $entry = $this->entries->create(
            name: $caption->name,
            mobile: $caption->mobile,
            extra1: $caption->extra1,
            extra2: $caption->extra2,
            photosExpected: $photosExpected,
            createdBy: $createdBy,
        );

        $this->activities->record(new ActivityData(
            action: 'entry.created',
            subject: $entry,
            new: array_filter([
                'name' => $entry->name,
                'mobile' => $entry->mobile,
                'extra_1' => $entry->extra_1,
                'extra_2' => $entry->extra_2,
                'photos_expected' => $entry->photos_expected,
            ], fn (mixed $value): bool => $value !== null),
        ));

        $this->activities->recordMany($this->savePhotoNumbers($entry, $caption->photoNumbers, $createdBy));

        return $entry->id;
    }
}
