<?php

namespace App\Services;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\AddPhotoNumbersData;
use App\DataTransferObjects\Input\WaitingFilterData;
use App\DataTransferObjects\Output\WaitingEntryData;
use App\Enums\SortOrder;
use App\Events\PhotoNumbersAdded;
use App\Exceptions\TooManyPhotoNumbersException;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Services\Concerns\RunsInTransactions;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Config\Repository as Config;

class PhotoNumberService implements PhotoNumberServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly PhotoNumberRepositoryContract $photoNumbers,
        private readonly EntryRepositoryContract $entries,
        private readonly ActivityLogServiceContract $activities,
        private readonly Config $config,
    ) {}

    public function usedToday(): array
    {
        // The day starts and ends in Cairo time; the query runs on UTC.
        $start = $this->today();

        return $this->photoNumbers->fullNumbersSavedBetween($start, $start->addDay());
    }

    public function waitingEntries(WaitingFilterData $filters): array
    {
        $today = $this->today();

        return array_values($this->entries
            ->missingPhotoNumbers($filters->search, $filters->sort === SortOrder::NewestFirst)
            ->map(fn (Entry $entry): WaitingEntryData => $this->row($entry, $today))
            ->all());
    }

    public function waitingCount(): int
    {
        return $this->entries->countMissingPhotoNumbers();
    }

    public function entry(int $id): WaitingEntryData
    {
        return $this->row($this->entries->getWithPhotoNumbers($id), $this->today());
    }

    public function add(AddPhotoNumbersData $data): int
    {
        return $this->transaction(function () use ($data): int {
            $entry = $this->entries->getWithPhotoNumbers($data->entryId);
            $missing = $entry->photos_expected - $entry->photoNumbers->count() - count($data->photoNumbers);

            if ($missing < 0) {
                throw new TooManyPhotoNumbersException;
            }

            foreach ($data->photoNumbers as $typed) {
                $photoNumber = $this->photoNumbers->create($entry, $typed->prefix, $typed->number, $data->assignedBy);

                $this->activities->record(new ActivityData(
                    action: 'photo_number.added',
                    subject: $entry,
                    new: ['full_number' => $photoNumber->full_number],
                ));
            }

            $this->broadcastAfterCommit(new PhotoNumbersAdded($entry->id));

            return $missing;
        });
    }

    private function row(Entry $entry, CarbonImmutable $today): WaitingEntryData
    {
        $at = CarbonImmutable::instance($entry->created_at ?? CarbonImmutable::now())->setTimezone($today->getTimezone());

        return new WaitingEntryData(
            id: $entry->id,
            name: $entry->name,
            info: $entry->extra_1 ?? $entry->extra_2,
            date: $at->toDateString(),
            time: $at->format('H:i'),
            isToday: $at->isSameDay($today),
            isYesterday: $at->isSameDay($today->subDay()),
            isThisYear: $at->year === $today->year,
            mobileEnding: $entry->mobile === null ? null : substr($entry->mobile, -4),
            photosExpected: $entry->photos_expected,
            photoNumbers: array_values($entry->photoNumbers
                ->sortBy('id')
                ->map(fn (PhotoNumber $number): string => $number->full_number)
                ->all()),
        );
    }

    /** The start of today in Cairo. */
    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now($this->config->string('app.display_timezone'))->startOfDay();
    }
}
