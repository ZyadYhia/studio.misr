<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\LoginData;
use App\DataTransferObjects\Input\ResetLoginData;
use App\DataTransferObjects\Output\LoginAccountData;
use App\DataTransferObjects\Output\LoginUserData;
use App\Exceptions\AccountLockedException;
use App\Models\User;

/**
 * Login by PIN or password, the wrong-try lock and the server reset
 * (PRD 03 D3-16 – D3-28, TDR-009).
 */
interface AuthenticationServiceContract
{
    /**
     * The login dropdown: active accounts, without the super admin (D3-20).
     *
     * @return list<LoginUserData>
     */
    public function loginOptions(): array;

    /**
     * Checks the typed PIN or password. Returns the user to log in, or null
     * when the login is refused. Only Fortify's login pipeline calls it: the
     * user goes straight to the guard, never to the frontend.
     *
     * @throws AccountLockedException
     */
    public function authenticate(LoginData $data): ?User;

    public function findAccount(string $username): ?LoginAccountData;

    public function resetLogin(ResetLoginData $data): void;

    /**
     * Only the super admin and the studio owner may log in with a password;
     * every other role, including roles created later, uses a PIN (PRD 03
     * D3-18, TDR-009).
     */
    public function canUsePassword(User $user): bool;
}
