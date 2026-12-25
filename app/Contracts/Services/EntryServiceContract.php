<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\CreateEntriesData;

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
}
