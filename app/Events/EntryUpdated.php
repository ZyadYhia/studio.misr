<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * One save of the edit screen changed this entry: its data, photo numbers,
 * number of photos or print status (TDR-018, PRD 02 D2-59 d, T-014). Sent
 * once, whatever changed. The staff lists, the search, the staff form's
 * duplicate-today check and the entry's open edit screens reload.
 */
final class EntryUpdated extends LiveUpdate
{
    public function __construct(int $entryId)
    {
        parent::__construct(BroadcastChannel::Entries, [$entryId]);
    }

    public function broadcastAs(): string
    {
        return 'entry.updated';
    }
}
