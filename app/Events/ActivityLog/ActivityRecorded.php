<?php

namespace App\Events\ActivityLog;

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;

/**
 * New activity history rows were saved: open history screens reload their rows
 * (TDR-018 `history` channel, T-016). One action that writes several rows sends
 * one event with all their IDs (T-037).
 */
final class ActivityRecorded extends LiveUpdate
{
    /**
     * @param  list<int>  $activityIds
     */
    public function __construct(array $activityIds)
    {
        parent::__construct(BroadcastChannel::History, $activityIds);
    }

    public function broadcastAs(): string
    {
        return 'activity.recorded';
    }
}
