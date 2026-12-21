<?php

namespace App\Events\Accounts;

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;

/**
 * An account was given a new PIN or password: open accounts screens reload their list
 * (TDR-018, T-008).
 */
final class AccountLoginReset extends LiveUpdate
{
    public function __construct(int $accountId)
    {
        parent::__construct(BroadcastChannel::Accounts, [$accountId]);
    }

    public function broadcastAs(): string
    {
        return 'account.login_reset';
    }
}
