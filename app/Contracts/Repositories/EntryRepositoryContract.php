<?php

namespace App\Contracts\Repositories;

use App\Models\Entry;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\ModelNotFoundException;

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
     * The same, for an entry that must exist.
     *
     * @throws ModelNotFoundException<Entry>
     */
    public function getWithPhotoNumbers(int $id): Entry;

    /**
     * The entries with these IDs, with their photo numbers loaded.
     *
     * @param  list<int>  $ids
     * @return Collection<int, Entry>
     */
    public function manyWithPhotoNumbers(array $ids): Collection;

    /**
     * The entries with fewer photo numbers than photos, from all days, by
     * the time they were saved, with their photo numbers loaded.
     *
     * @param  string|null  $search  Part of the name or the mobile.
     * @return Collection<int, Entry>
     */
    public function missingPhotoNumbers(?string $search, bool $newestFirst): Collection;

    public function countMissingPhotoNumbers(): int;

    /**
     * The entries that have all their photo numbers, whose last one was added
     * from $from until just before $to, and that aren't fully printed (PRD 02
     * D2-15, D2-41, D2-53), by the time they were saved, with their photo
     * numbers loaded.
     *
     * @return Collection<int, Entry>
     */
    public function readyForPrinting(CarbonImmutable $from, CarbonImmutable $to, bool $newestFirst): Collection;

    /**
     * A new entry: no photo numbers yet, version 1 (schema.md default).
     */
    public function create(
        string $name,
        ?string $mobile,
        ?string $extra1,
        ?string $extra2,
        int $photosExpected,
        int $createdBy,
    ): Entry;

    /**
     * Adds 1 to the entry's version, once per save (architecture.md §5).
     */
    public function increaseVersion(Entry $entry): void;
}
