<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\ActivityData;

/**
 * The only way to write to the activity history (TDR-011, architecture.md §5).
 * Services call it after each operation, inside the same transaction; log in /
 * log out and failed backups call it from event listeners.
 */
interface ActivityLogServiceContract
{
    public function record(ActivityData $activity): void;

    /**
     * Records several rows of one action, in the order given, with one live
     * event for all of them (TDR-018, T-037). An empty list does nothing.
     *
     * @param  list<ActivityData>  $activities
     */
    public function recordMany(array $activities): void;
}
