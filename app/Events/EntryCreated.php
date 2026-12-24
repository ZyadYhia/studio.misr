<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * One save of the customer form created these entries (TDR-018, T-010). The
 * staff lists (T-011, T-012) and the staff form's duplicate-today check
 * reload when it arrives.
 */
final class EntryCreated extends LiveUpdate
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
        return 'entry.created';
    }
}
