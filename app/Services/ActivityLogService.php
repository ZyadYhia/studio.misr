<?php

namespace App\Services;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\Events\ActivityLog\ActivityRecorded;
use App\Models\User;
use App\Services\Concerns\RunsInTransactions;
use Illuminate\Contracts\Auth\Guard;
use Illuminate\Http\Request;
use Spatie\Activitylog\Models\Activity;

/**
 * Records who did what, with their role, account, device (IP and user agent)
 * and the old / new values (TDR-011). The time is the row's `created_at` (UTC).
 * Once the rows are committed, open history screens are told to reload, with
 * one event however many rows were written (TDR-018 `history` channel, T-016,
 * T-037).
 */
class ActivityLogService implements ActivityLogServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly ActivityLogRepositoryContract $activities,
        private readonly Request $request,
        private readonly Guard $auth,
    ) {}

    public function record(ActivityData $activity): void
    {
        $row = $this->write($activity);

        $this->broadcastAfterCommit(new ActivityRecorded([$row->id]));
    }

    public function recordMany(array $activities): void
    {
        if ($activities === []) {
            return;
        }

        $ids = $this->transaction(fn (): array => array_map(
            fn (ActivityData $activity): int => $this->write($activity)->id,
            $activities,
        ));

        $this->broadcastAfterCommit(new ActivityRecorded($ids));
    }

    private function write(ActivityData $activity): Activity
    {
        $causer = $activity->causer ?? $this->currentUser();

        return $this->activities->create(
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
