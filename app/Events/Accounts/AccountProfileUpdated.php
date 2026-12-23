<?php

namespace App\Events\Accounts;

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;

/**
 * A user changed their own name or username on "My account settings": open accounts
 * screens reload their list (TDR-018, T-024).
 */
final class AccountProfileUpdated extends LiveUpdate
{
    public function __construct(int $accountId)
    {
        parent::__construct(BroadcastChannel::Accounts, [$accountId]);
    }

    public function broadcastAs(): string
    {
        return 'account.profile_updated';
    }
}
