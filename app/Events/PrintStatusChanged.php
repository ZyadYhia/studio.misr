<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * One save changed the print status of one entry, or of several at once
 * (TDR-018, T-025).
 */
final class PrintStatusChanged extends LiveUpdate
{
    /**
     * @param  list<int>  $entryIds
     */
    public function __construct(array $entryIds)
    {
        parent::__construct(BroadcastChannel::Entries, $entryIds);
    }

    public function broadcastAs(): string
    {
        return 'print_status.changed';
    }
}
