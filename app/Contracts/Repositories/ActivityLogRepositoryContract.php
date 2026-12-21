<?php

namespace App\Contracts\Repositories;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Models\Activity;

/**
 * Storage for the activity history: written only by ActivityLogService,
 * read only by ActivityHistoryService (architecture.md §5, §6).
 */
interface ActivityLogRepositoryContract
{
    /**
     * @param  array<string, mixed>  $properties  Request metadata (role, IP, user agent, account).
     * @param  array<string, mixed>  $old
     * @param  array<string, mixed>  $new
     */
    public function create(
        string $action,
        ?User $causer,
        ?Model $subject,
        array $properties,
        array $old,
        array $new,
    ): Activity;

    /**
     * One page of rows, with their user and subject (an entry with its photo
     * numbers) loaded. Filters left null are not applied.
     *
     * @param  list<string>|null  $actions  Only these action keys.
     * @param  CarbonImmutable|null  $fromUtc  Rows at or after this moment.
     * @param  CarbonImmutable|null  $toUtc  Rows at or before this moment.
     * @param  string|null  $photoNumber  Rows whose entry has a photo number containing this.
     * @return LengthAwarePaginator<int, Activity>
     */
    public function page(
        ?int $causerId,
        bool $withoutCauser,
        ?array $actions,
        ?CarbonImmutable $fromUtc,
        ?CarbonImmutable $toUtc,
        ?string $photoNumber,
        ?int $entryId,
        bool $newestFirst,
        int $perPage,
        int $page,
    ): LengthAwarePaginator;
}
