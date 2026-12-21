<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\ChangeAccountRoleData;
use App\DataTransferObjects\Input\CreateAccountData;
use App\DataTransferObjects\Input\ResetAccountLoginData;
use App\DataTransferObjects\Output\AccountData;
use App\Exceptions\AccountUsesPasswordException;

/**
 * The accounts screen (PRD 03, T-008, T-017): list, create, disable, re-enable,
 * reset logins and change roles. Who may do what is checked before, in the Form Requests;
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

    /**
     * Gives an account another role: staff, studio owner or a role created
     * later; never to or from the super admin and "عميل" roles (PRD 03 D3-39,
     * D3-56).
     *
     * @throws AccountUsesPasswordException when a password account would get a PIN-only role.
     */
    public function changeRole(ChangeAccountRoleData $data): void;
}
