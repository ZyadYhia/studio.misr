<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * A backup result was saved in `system_status.last_backup`, failed or
 * successful (TDR-016, TDR-018, T-026). The app shell of a user with "See
 * backup status" reloads its failed-backup banner when it arrives.
 */
final class BackupStatusChanged extends LiveUpdate
{
    /**
     * @param  int  $statusId  The `system_status` row of the last backup.
     */
    public function __construct(int $statusId)
    {
        parent::__construct(BroadcastChannel::BackupStatus, [$statusId]);
    }

    public function broadcastAs(): string
    {
        return 'backup.status_changed';
    }
}
