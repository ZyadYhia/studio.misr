<?php

namespace App\Contracts\Repositories;

use App\Models\Entry;

/**
 * Storage for entries (schema.md `entries`). Entries are never deleted (PRD 00 D12).
 */
interface EntryRepositoryContract
{
    /**
     * The entry with its photo numbers loaded.
     */
    public function findWithPhotoNumbers(int $id): ?Entry;
}
