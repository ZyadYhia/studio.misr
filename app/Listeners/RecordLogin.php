<?php

namespace App\Listeners;

use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\Models\User;
use Illuminate\Auth\Events\Login;

/**
 * Logs every log in (PRD 03 D3-24, TDR-011, architecture.md §5).
 */
class RecordLogin
{
    public function __construct(
        private readonly ActivityLogServiceContract $activityLog,
    ) {}

    public function handle(Login $event): void
    {
        if (! $event->user instanceof User) {
            return;
        }

        $this->activityLog->record(new ActivityData(
            action: 'auth.logged_in',
            causer: $event->user,
            subject: $event->user,
        ));
    }
}
