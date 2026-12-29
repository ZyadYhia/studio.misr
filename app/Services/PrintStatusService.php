<?php

namespace App\Services;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\PrintStatusServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\ChangePrintStatusData;
use App\DataTransferObjects\Input\ChangePrintStatusesData;
use App\DataTransferObjects\Input\EntryToChangeData;
use App\DataTransferObjects\Input\ReadyFilterData;
use App\DataTransferObjects\Output\ChangedEntryData;
use App\DataTransferObjects\Output\PrintStatusData;
use App\DataTransferObjects\Output\PrintStatusesChangedData;
use App\DataTransferObjects\Output\ReadyEntryData;
use App\Enums\PrintAction;
use App\Enums\PrintStatus;
use App\Enums\SortOrder;
use App\Events\PrintStatusChanged;
use App\Exceptions\EntryChangedException;
use App\Exceptions\MissingPhotoNumbersException;
use App\Exceptions\PhotoNumberOfAnotherEntryException;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Services\Concerns\RunsInTransactions;
use App\Services\Concerns\ShowsPrintStatus;
use App\Services\Concerns\ShowsTimeEntered;
use Carbon\CarbonImmutable;

class PrintStatusService implements PrintStatusServiceContract
{
    use RunsInTransactions, ShowsPrintStatus, ShowsTimeEntered;

    public function __construct(
        private readonly EntryRepositoryContract $entries,
        private readonly PhotoNumberRepositoryContract $photoNumbers,
        private readonly PrintEventRepositoryContract $printEvents,
        private readonly ActivityLogServiceContract $activities,
    ) {}

    public function readyEntries(ReadyFilterData $filters): array
    {
        // The day starts and ends in Cairo time; the query runs on UTC.
        return array_values($this->entries
            ->readyForPrinting($filters->day, $filters->day->addDay(), $filters->sort === SortOrder::NewestFirst)
            ->map(fn (Entry $entry): ReadyEntryData => $this->readyEntry($entry, $filters->today))
            ->all());
    }

    public function latest(int $entryId): PrintStatusData
    {
        return $this->printStatus($this->entries->getWithPhotoNumbers($entryId));
    }

    public function change(ChangePrintStatusData $data): PrintStatusData
    {
        return $this->transaction(function () use ($data): PrintStatusData {
            $entry = $this->entries->getWithPhotoNumbers($data->entryId);

            if ($entry->version !== $data->version) {
                throw new EntryChangedException;
            }

            $activities = $this->setPrinted($entry, $data->printed, $data->changedBy);

            if ($activities === []) {
                return $this->printStatus($entry);
            }

            $this->activities->recordMany($activities);
            $this->entries->increaseVersion($entry);
            $this->broadcastAfterCommit(new PrintStatusChanged([$entry->id]));

            return $this->printStatus($this->entries->getWithPhotoNumbers($entry->id));
        });
    }

    public function setPrinted(Entry $entry, array $printed, int $changedBy): array
    {
        $this->refusePhotosOfAnotherEntry($entry, $printed);

        $toMark = $this->photos($entry, PrintStatus::NotPrinted, $printed);
        $toSetBack = array_values(array_filter(
            $this->photos($entry, PrintStatus::Printed),
            fn (PhotoNumber $photo): bool => ! in_array($photo->id, $printed, true),
        ));

        if ($toMark !== [] && $this->missesPhotoNumbers($entry)) {
            throw new MissingPhotoNumbersException;
        }

        return [
            ...$this->save($entry, $toMark, PrintStatus::Printed, $changedBy),
            ...$this->save($entry, $toSetBack, PrintStatus::NotPrinted, $changedBy),
        ];
    }

    public function changeMany(ChangePrintStatusesData $data): PrintStatusesChangedData
    {
        return $this->transaction(function () use ($data): PrintStatusesChangedData {
            $entries = $this->entries
                ->manyWithPhotoNumbers(array_map(fn (EntryToChangeData $sent): int => $sent->id, $data->entries))
                ->keyBy('id');
            $changed = [];
            $skipped = [];
            $activities = [];

            foreach ($data->entries as $sent) {
                $entry = $entries->get($sent->id);

                if ($entry === null) {
                    continue;
                }

                $photos = $this->photosToChange($entry, $sent, $data->status);

                if ($photos === []) {
                    $skipped[] = $this->printStatus($entry);

                    continue;
                }

                $activities = [...$activities, ...$this->save($entry, $photos, $data->status, $data->changedBy)];
                $this->entries->increaseVersion($entry);
                $changed[] = new ChangedEntryData($entry->id, $entry->version);
            }

            if ($changed !== []) {
                $this->activities->recordMany($activities);
                $this->broadcastAfterCommit(new PrintStatusChanged(
                    array_map(fn (ChangedEntryData $entry): int => $entry->id, $changed),
                ));
            }

            return new PrintStatusesChangedData($changed, count($data->entries) - count($changed), $skipped);
        });
    }

    private function readyEntry(Entry $entry, CarbonImmutable $today): ReadyEntryData
    {
        $entered = $this->timeEntered($entry, $today);

        return new ReadyEntryData(
            id: $entry->id,
            name: $entry->name,
            info: $entry->extra_1 ?? $entry->extra_2,
            enteredAt: $entered['at'],
            date: $entered['date'],
            time: $entered['time'],
            isToday: $entered['isToday'],
            isYesterday: $entered['isYesterday'],
            isThisYear: $entered['isThisYear'],
            print: $this->printStatus($entry),
        );
    }

    /**
     * The photos of one of several entries that change; none when the entry is
     * skipped (PRD 02 D2-51).
     *
     * @return list<PhotoNumber>
     */
    private function photosToChange(Entry $entry, EntryToChangeData $sent, PrintStatus $status): array
    {
        if ($entry->version !== $sent->version) {
            return [];
        }

        $this->refusePhotosOfAnotherEntry($entry, $sent->photoNumbers);

        return match (true) {
            $status === PrintStatus::NotPrinted => $this->photos($entry, PrintStatus::Printed, $sent->photoNumbers),
            $this->missesPhotoNumbers($entry) => [],
            default => $this->photos($entry, PrintStatus::NotPrinted),
        };
    }

    /**
     * Saves the photos' new status with one print event each, and returns the
     * history row of the entry for this direction (PRD 02 D2-33, D2-34,
     * PRD 03 D3-24, D3-53).
     *
     * @param  list<PhotoNumber>  $photos
     * @return list<ActivityData>
     */
    private function save(Entry $entry, array $photos, PrintStatus $status, int $changedBy): array
    {
        if ($photos === []) {
            return [];
        }

        $printed = $status === PrintStatus::Printed;
        $ids = array_map(fn (PhotoNumber $photo): int => $photo->id, $photos);

        $this->photoNumbers->setPrintStatus($ids, $status);
        $this->printEvents->createForPhotos($ids, $changedBy, $printed ? PrintAction::Printed : PrintAction::Unprinted);

        return [new ActivityData(
            action: $printed ? 'entry.printed' : 'entry.set_not_printed',
            subject: $entry,
            old: ['print_status' => ($printed ? PrintStatus::NotPrinted : PrintStatus::Printed)->value],
            new: [
                'print_status' => $status->value,
                'photo_numbers' => array_map(fn (PhotoNumber $photo): string => $photo->full_number, $photos),
            ],
        )];
    }

    /**
     * The entry's photos with this status, in the order added, only those with
     * the given IDs when there are any.
     *
     * @param  list<int>|null  $only
     * @return list<PhotoNumber>
     */
    private function photos(Entry $entry, PrintStatus $status, ?array $only = null): array
    {
        return array_values($entry->photoNumbers
            ->sortBy('id')
            ->filter(fn (PhotoNumber $photo): bool => $photo->print_status === $status
                && ($only === null || in_array($photo->id, $only, true)))
            ->all());
    }

    private function missesPhotoNumbers(Entry $entry): bool
    {
        return $entry->photoNumbers->count() < $entry->photos_expected;
    }

    /**
     * @param  list<int>  $ids
     */
    private function refusePhotosOfAnotherEntry(Entry $entry, array $ids): void
    {
        if (array_diff($ids, $entry->photoNumbers->modelKeys()) !== []) {
            throw new PhotoNumberOfAnotherEntryException;
        }
    }
}
