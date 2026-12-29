<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\AddPhotoNumbersData;
use App\DataTransferObjects\Input\EntryEditorData;
use App\DataTransferObjects\Input\WaitingFilterData;
use App\DataTransferObjects\Output\WaitingEntryData;
use App\Exceptions\TooManyPhotoNumbersException;

/**
 * Photo numbers (PRD 02).
 */
interface PhotoNumberServiceContract
{
    /**
     * The full photo numbers saved today, a Cairo day (architecture.md §5),
     * for the duplicate-today warning (PRD 02 D2-3, D2-50).
     *
     * @return list<string>
     */
    public function usedToday(): array;

    /**
     * Every entry still missing a photo number, from all days, by the time
     * it was entered (PRD 02 D2-12, D2-13, D2-15, D2-45).
     *
     * @return list<WaitingEntryData>
     */
    public function waitingEntries(WaitingFilterData $filters): array;

    /**
     * How many entries are waiting, whatever is searched.
     */
    public function waitingCount(): int;

    /**
     * One entry as the waiting list shows it, also once it is complete.
     */
    public function entry(int $id, EntryEditorData $viewer): WaitingEntryData;

    /**
     * Adds photo numbers to an entry, all of them or none, and returns how
     * many it still misses (PRD 02 D2-1, D2-14, D2-15).
     *
     * @throws TooManyPhotoNumbersException when they don't all fit any more (D2-54)
     */
    public function add(AddPhotoNumbersData $data): int;
}
