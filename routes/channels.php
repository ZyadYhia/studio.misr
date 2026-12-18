<?php

use App\Enums\BroadcastChannel;
use App\Enums\Permission;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

/*
 * Live-update channels (TDR-018). All are private and authorised by
 * permission through the gate, so the super admin bypass applies (TDR-010).
 */
foreach (BroadcastChannel::cases() as $channel) {
    Broadcast::channel($channel->value, fn (User $user): bool => $user->canAny(
        array_map(fn (Permission $permission): string => $permission->value, $channel->permissions()),
    ));
}
