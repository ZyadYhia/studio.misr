<?php

namespace App\Services;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\Models\User;
use Illuminate\Contracts\Auth\Guard;
use Illuminate\Http\Request;

/**
 * Records who did what, with their role, account, device (IP and user agent)
 * and the old / new values (TDR-011). The time is the row's `created_at` (UTC).
 */
class ActivityLogService implements ActivityLogServiceContract
{
    public function __construct(
        private readonly ActivityLogRepositoryContract $activities,
        private readonly Request $request,
        private readonly Guard $auth,
    ) {}

    public function record(ActivityData $activity): void
    {
        $causer = $activity->causer ?? $this->currentUser();

        $this->activities->create(
            action: $activity->action,
            causer: $causer,
            subject: $activity->subject,
            properties: [
                'role' => $causer?->getRoleNames()->first(),
                'account' => $causer?->username,
                'ip' => $this->request->ip(),
                'user_agent' => $this->request->userAgent(),
            ],
            old: $activity->old,
            new: $activity->new,
        );
    }

    private function currentUser(): ?User
    {
        $user = $this->auth->user();

        return $user instanceof User ? $user : null;
    }
}
