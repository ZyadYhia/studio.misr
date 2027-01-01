<?php

namespace App\Services;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use App\DataTransferObjects\Input\AddPhotoNumbersData;
use App\DataTransferObjects\Input\EntryEditorData;
use App\DataTransferObjects\Input\WaitingFilterData;
use App\DataTransferObjects\Output\WaitingEntryData;
use App\Enums\SortOrder;
use App\Events\PhotoNumbersAdded;
use App\Exceptions\TooManyPhotoNumbersException;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Services\Concerns\ChecksEditTime;
use App\Services\Concerns\RunsInTransactions;
use App\Services\Concerns\SavesPhotoNumbers;
use App\Services\Concerns\ShowsTimeEntered;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Config\Repository as Config;

class PhotoNumberService implements PhotoNumberServiceContract
{
    use ChecksEditTime, RunsInTransactions, SavesPhotoNumbers, ShowsTimeEntered;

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
            ->missingPhotoNumbers(
                $filters->search,
                $filters->viewer->seesMobile,
                $filters->sort === SortOrder::NewestFirst,
            )
            ->map(fn (Entry $entry): WaitingEntryData => $this->row($entry, $today, $filters->viewer))
            ->all());
    }

    public function waitingCount(): int
    {
        return $this->entries->countMissingPhotoNumbers();
    }

    public function entry(int $id, EntryEditorData $viewer): WaitingEntryData
    {
        return $this->row($this->entries->getWithPhotoNumbers($id), $this->today(), $viewer);
    }

    public function add(AddPhotoNumbersData $data): int
    {
        return $this->transaction(function () use ($data): int {
            $entry = $this->entries->getWithPhotoNumbers($data->entryId);
            $missing = $entry->photos_expected - $entry->photoNumbers->count() - count($data->photoNumbers);

            if ($missing < 0) {
                throw new TooManyPhotoNumbersException($entry->photoNumbers->count());
            }

            $this->activities->recordMany($this->savePhotoNumbers($entry, $data->photoNumbers, $data->assignedBy));
            // A change to the entry: a save that started before it is refused (D2-37).
            $this->entries->increaseVersion($entry);
            $this->broadcastAfterCommit(new PhotoNumbersAdded($entry->id));

            return $missing;
        });
    }

    private function row(Entry $entry, CarbonImmutable $today, EntryEditorData $viewer): WaitingEntryData
    {
        $entered = $this->timeEntered($entry, $today);

        return new WaitingEntryData(
            id: $entry->id,
            name: $entry->name,
            info: $entry->extra_1 ?? $entry->extra_2,
            date: $entered['date'],
            time: $entered['time'],
            isToday: $entered['isToday'],
            isYesterday: $entered['isYesterday'],
            isThisYear: $entered['isThisYear'],
            // Never sent without "See customer mobile" (D2-54 g).
            mobileEnding: $entry->mobile === null || ! $viewer->seesMobile ? null : substr($entry->mobile, -4),
            photosExpected: $entry->photos_expected,
            photoNumbers: array_values($entry->photoNumbers
                ->sortBy('id')
                ->map(fn (PhotoNumber $number): string => $number->full_number)
                ->all()),
            edit: $this->editAccess($entry, $viewer),
        );
    }

    /** The start of today in Cairo. */
    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now($this->config->string('app.display_timezone'))->startOfDay();
    }
}
