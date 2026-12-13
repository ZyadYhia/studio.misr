<?php

namespace App\Contracts\Repositories;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Models\Activity;

/**
 * Storage for the activity history. Used only by ActivityLogService.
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
}
