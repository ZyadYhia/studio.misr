<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\CreateEntriesData;
use App\DataTransferObjects\Input\EntryEditorData;
use App\DataTransferObjects\Input\UpdateEntryData;
use App\DataTransferObjects\Output\EditedEntryData;
use App\Exceptions\EditTimeOverException;
use App\Exceptions\EntryChangedException;
use App\Exceptions\MissingPhotoNumbersException;
use App\Exceptions\PhotoNumberOfAnotherEntryException;
use App\Exceptions\TooManyPhotoNumbersException;

/**
 * Customer entries (PRD 01, architecture.md §4 "Customer entry").
 */
interface EntryServiceContract
{
    /**
     * Saves one customer form in one transaction (PRD 01 D1-26 – D1-28,
     * schema.md): the same caption → one entry with `photos_expected` = the
     * number of photos; a different caption per photo → one entry per photo
     * with `photos_expected` = 1. The photo numbers typed on the staff form
     * are saved with them (D1-17). Every entry and photo number is logged,
     * and the save is broadcast after the commit (TDR-011, TDR-018).
     *
     * @return list<int> The new entries' IDs, in photo order.
     */
    public function create(CreateEntriesData $data): array;

    /**
     * The entry as the edit screen shows it to this user, with what they may
     * change on it now (PRD 02 D2-59).
     */
    public function forEditing(int $id, EntryEditorData $editor): EditedEntryData;

    /**
     * Saves the edit screen: the data, corrected and added photo numbers and
     * print statuses, all of them or none (PRD 02 D2-59 d). Only what differs
     * from the saved entry changes and is checked against the 10 minutes; the
     * version goes up once, and there is one broadcast. When nothing differs,
     * nothing is saved.
     *
     * @throws EntryChangedException when the version is old (D2-37)
     * @throws EditTimeOverException when a change's 10 minutes are over (D2-4, D2-10, D2-59 c)
     * @throws TooManyPhotoNumbersException when the photos would be fewer than their numbers (D2-44)
     * @throws MissingPhotoNumbersException when a photo would be marked printed while the entry misses a number (D2-42)
     * @throws PhotoNumberOfAnotherEntryException
     */
    public function update(UpdateEntryData $data): void;
}
