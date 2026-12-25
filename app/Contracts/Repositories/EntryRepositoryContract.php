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

    /**
     * A new entry: not printed, version 1 (schema.md defaults).
     */
    public function create(
        string $name,
        ?string $mobile,
        ?string $extra1,
        ?string $extra2,
        int $photosExpected,
        int $createdBy,
    ): Entry;
}
