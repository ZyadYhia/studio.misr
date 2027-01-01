<?php

namespace App\Contracts\Repositories;

use App\Enums\SearchStatus;
use App\Models\Entry;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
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
     * The entry with its photo numbers and who created it, with their role.
     *
     * @throws ModelNotFoundException<Entry>
     */
    public function getForEditing(int $id): Entry;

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
     * @param  string|null  $search  Part of the name, whatever its hamzas (PRD 02 D2-57 c), or of the mobile.
     * @param  bool  $withMobile  Whether the mobile is searched too (PRD 02 D2-54 g).
     * @return Collection<int, Entry>
     */
    public function missingPhotoNumbers(?string $search, bool $withMobile, bool $newestFirst): Collection;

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
     * The entries that match everything given, by the time they were saved,
     * with their photo numbers loaded: the first $limit of them and the count
     * of all (PRD 02 D2-5, D2-17, D2-21, D2-57).
     *
     * @param  string|null  $photoNumber  Digits: part of the number, whatever its prefix. Anything else: part of the full number.
     * @param  string|null  $name  Part of the name, whatever its hamzas.
     * @param  string|null  $mobile  Part of the mobile.
     * @param  CarbonImmutable|null  $from  Saved at this time or later.
     * @param  CarbonImmutable|null  $until  Saved before this time.
     * @return LengthAwarePaginator<int, Entry>
     */
    public function search(
        ?string $photoNumber,
        ?string $name,
        ?string $mobile,
        ?SearchStatus $status,
        ?CarbonImmutable $from,
        ?CarbonImmutable $until,
        bool $newestFirst,
        int $limit,
    ): LengthAwarePaginator;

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
     * Writes the entry's data. The version is raised once for the whole save,
     * by increaseVersion().
     */
    public function update(
        Entry $entry,
        string $name,
        ?string $mobile,
        ?string $extra1,
        ?string $extra2,
        int $photosExpected,
    ): void;

    /**
     * Adds 1 to the entry's version, once per save (architecture.md §5).
     */
    public function increaseVersion(Entry $entry): void;
}
