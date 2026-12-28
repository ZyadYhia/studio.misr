<?php

namespace App\Contracts\Repositories;

use App\Enums\PrintStatus;
use App\Models\Entry;
use App\Models\PhotoNumber;
use Carbon\CarbonImmutable;

/**
 * Storage for photo numbers (schema.md `photo_numbers`). A photo number is
 * never removed (PRD 02 D2-43).
 */
interface PhotoNumberRepositoryContract
{
    /**
     * `full_number` is written once from the prefix and the number (TDR-006).
     */
    public function create(Entry $entry, string $prefix, string $number, int $assignedBy): PhotoNumber;

    /**
     * @param  list<int>  $ids
     */
    public function setPrintStatus(array $ids, PrintStatus $status): void;

    /**
     * The distinct full photo numbers saved in [$from, $to).
     *
     * @return list<string>
     */
    public function fullNumbersSavedBetween(CarbonImmutable $from, CarbonImmutable $to): array;
}
