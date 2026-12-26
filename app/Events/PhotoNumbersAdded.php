<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * One save added photo numbers to a waiting entry (TDR-018, T-011). The
 * waiting list reloads when it arrives, and so does the staff form's
 * duplicate-today check (PRD 02 D2-50).
 */
final class PhotoNumbersAdded extends LiveUpdate
{
    public function __construct(int $entryId)
    {
        parent::__construct(BroadcastChannel::Entries, [$entryId]);
    }

    public function broadcastAs(): string
    {
        return 'photo_number.added';
    }
}
