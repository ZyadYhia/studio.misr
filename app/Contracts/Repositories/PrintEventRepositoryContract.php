<?php

namespace App\Contracts\Repositories;

use App\Enums\PrintAction;
use App\Models\PrintEvent;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;

/**
 * Storage for print events (schema.md `print_events`): one row per photo
 * changed, only ever added (PRD 02 D2-33, D2-34).
 */
interface PrintEventRepositoryContract
{
    /**
     * @param  list<int>  $photoNumberIds
     */
    public function createForPhotos(array $photoNumberIds, int $userId, PrintAction $action): void;

    /**
     * How many photos each account marked printed in the period, every
     * printing counted (PRD 02 D2-34): the highest count first, then by name.
     *
     * @param  CarbonImmutable|null  $from  The first moment; null counts from the start.
     * @param  CarbonImmutable  $until  The first moment after the period.
     * @return list<array{id: int, name: string, count: int}>
     */
    public function countPrintedByUser(?CarbonImmutable $from, CarbonImmutable $until): array;

    /**
     * The first printings of the period, with their photo, entry and account,
     * ordered by when the entry was entered, then by the printing
     * (PRD 02 D2-45, D2-58 b).
     *
     * @return Collection<int, PrintEvent>
     */
    public function printed(?CarbonImmutable $from, CarbonImmutable $until, bool $newestFirst, int $limit): Collection;
}
