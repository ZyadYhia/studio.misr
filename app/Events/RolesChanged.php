<?php

namespace App\Events;

use App\Enums\BroadcastChannel;

/**
 * A role was created, renamed, deleted or had its permissions changed
 * (TDR-018, T-017). The roles screen reloads its roles and the accounts
 * screen its role list when it arrives.
 */
final class RolesChanged extends LiveUpdate
{
    /**
     * @param  list<int>  $roleIds
     */
    public function __construct(array $roleIds)
    {
        parent::__construct(BroadcastChannel::Roles, $roleIds);
    }

    public function broadcastAs(): string
    {
        return 'roles.changed';
    }
}
