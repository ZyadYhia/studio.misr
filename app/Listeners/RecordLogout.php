<?php

namespace App\Listeners;

use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\Models\User;
use Illuminate\Auth\Events\Logout;

/**
 * Logs every log out, by the user or after 30 idle minutes (PRD 03 D3-19,
 * D3-24, TDR-011, architecture.md §5).
 */
class RecordLogout
{
    public function __construct(
        private readonly ActivityLogServiceContract $activityLog,
    ) {}

    public function handle(Logout $event): void
    {
        if (! $event->user instanceof User) {
            return;
        }

        $this->activityLog->record(new ActivityData(
            action: 'auth.logged_out',
            causer: $event->user,
            subject: $event->user,
        ));
    }
}
