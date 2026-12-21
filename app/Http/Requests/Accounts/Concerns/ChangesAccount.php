<?php

namespace App\Http\Requests\Accounts\Concerns;

use App\Enums\Role;
use App\Models\User;

/**
 * A request about one account (`{account}` in the URL). Super admin accounts
 * are never changed from the accounts screen, not even by the super admin,
 * who otherwise passes every check (PRD 03 D3-49, TDR-010).
 */
trait ChangesAccount
{
    public function authorize(): bool
    {
        $account = $this->account();

        return ! $account->hasRole(Role::SuperAdmin)
            && ($this->user()?->can('manage', $account) ?? false);
    }

    public function account(): User
    {
        $account = $this->route('account');

        assert($account instanceof User);

        return $account;
    }
}
