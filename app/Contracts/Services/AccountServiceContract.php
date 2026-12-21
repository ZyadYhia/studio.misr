<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\CreateAccountData;
use App\DataTransferObjects\Input\ResetAccountLoginData;
use App\DataTransferObjects\Output\AccountData;

/**
 * The accounts screen (PRD 03, T-008): list, create, disable, re-enable and
 * reset logins. Who may do what is checked before, in the Form Requests;
 * accounts are never deleted (D3-11). Every change is logged and broadcast
 * on the `accounts` channel (TDR-011, TDR-018).
 */
interface AccountServiceContract
{
    /**
     * @return list<AccountData>
     */
    public function list(bool $withSuperAdmins): array;

    public function create(CreateAccountData $data): void;

    public function disable(int $accountId): void;

    public function enable(int $accountId): void;

    public function resetLogin(ResetAccountLoginData $data): void;
}
