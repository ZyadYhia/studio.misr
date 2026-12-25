<?php

namespace App\Events\Accounts;

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;

/**
 * A user changed their own login method or PIN / password on "My account settings": open accounts
 * screens reload their list (TDR-018, T-024).
 */
final class AccountLoginChanged extends LiveUpdate
{
    public function __construct(int $accountId)
    {
        parent::__construct(BroadcastChannel::Accounts, [$accountId]);
    }

    public function broadcastAs(): string
    {
        return 'account.login_changed';
    }
}
