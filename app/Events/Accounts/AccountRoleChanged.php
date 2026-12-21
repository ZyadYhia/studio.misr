<?php

namespace App\Events\Accounts;

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;

/**
 * The super admin gave an account another role (PRD 03 D3-39, D3-55;
 * TDR-018, T-017).
 */
final class AccountRoleChanged extends LiveUpdate
{
    public function __construct(int $accountId)
    {
        parent::__construct(BroadcastChannel::Accounts, [$accountId]);
    }

    public function broadcastAs(): string
    {
        return 'account.role_changed';
    }
}
