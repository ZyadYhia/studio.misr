<?php

namespace App\Events\ActivityLog;

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;

/**
 * A new activity history row was saved: open history screens reload their
 * rows (TDR-018 `history` channel, T-016).
 */
final class ActivityRecorded extends LiveUpdate
{
    public function __construct(int $activityId)
    {
        parent::__construct(BroadcastChannel::History, [$activityId]);
    }

    public function broadcastAs(): string
    {
        return 'activity.recorded';
    }
}
