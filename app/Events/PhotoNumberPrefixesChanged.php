<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * A photo number prefix was added, changed, removed or marked as the default
 * (TDR-018, T-009). The settings screen and the prefix dropdowns reload their
 * prefixes when it arrives.
 */
final class PhotoNumberPrefixesChanged extends LiveUpdate
{
    /**
     * @param  list<int>  $prefixIds
     */
    public function __construct(array $prefixIds)
    {
        parent::__construct(BroadcastChannel::Settings, $prefixIds);
    }

    public function broadcastAs(): string
    {
        return 'prefixes.changed';
    }
}
