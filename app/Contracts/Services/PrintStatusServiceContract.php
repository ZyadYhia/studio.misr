<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\ChangePrintStatusData;
use App\DataTransferObjects\Input\ChangePrintStatusesData;
use App\DataTransferObjects\Input\ReadyFilterData;
use App\DataTransferObjects\Output\PrintStatusData;
use App\DataTransferObjects\Output\PrintStatusesChangedData;
use App\DataTransferObjects\Output\ReadyEntryData;
use App\Exceptions\EntryChangedException;
use App\Exceptions\MissingPhotoNumbersException;
use App\Exceptions\PhotoNumberOfAnotherEntryException;

/**
 * The "ready for printing" list, and marking photos printed and setting them
 * back from every screen that offers it (PRD 02 D2-9, D2-15, D2-18, D2-32,
 * D2-53, architecture.md §4 "Print status").
 */
interface PrintStatusServiceContract
{
    /**
     * The entries ready for printing on the chosen day: they have all their
     * photo numbers, the last one added that day, and aren't fully printed
     * (D2-15, D2-41, D2-53).
     *
     * @return list<ReadyEntryData>
     */
    public function readyEntries(ReadyFilterData $filters): array;

    /**
     * The entry's print status as it is now.
     */
    public function latest(int $entryId): PrintStatusData;

    /**
     * Sets which photos of one entry are printed and returns its new status.
     * Only photos whose status differs change; when none does, nothing is
     * saved.
     *
     * @throws EntryChangedException when the version is old (D2-37)
     * @throws MissingPhotoNumbersException when a photo would be marked while the entry misses a number (D2-42)
     * @throws PhotoNumberOfAnotherEntryException
     */
    public function change(ChangePrintStatusData $data): PrintStatusData;

    /**
     * Marks every photo of several entries printed, or sets the named photos
     * back, in one transaction. An entry with an old version, with nothing to
     * change, or that may not change (D2-42) is skipped (D2-51).
     *
     * @throws PhotoNumberOfAnotherEntryException
     */
    public function changeMany(ChangePrintStatusesData $data): PrintStatusesChangedData;
}
