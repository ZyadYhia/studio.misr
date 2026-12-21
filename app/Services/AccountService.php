<?php

namespace App\Services;

use App\Contracts\Repositories\UserRepositoryContract;
use App\Contracts\Services\AccountServiceContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\AuthenticationServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\CreateAccountData;
use App\DataTransferObjects\Input\ResetAccountLoginData;
use App\DataTransferObjects\Input\ResetLoginData;
use App\DataTransferObjects\Output\AccountData;
use App\Enums\LoginMethod;
use App\Enums\Role;
use App\Events\Accounts\AccountCreated;
use App\Events\Accounts\AccountDisabled;
use App\Events\Accounts\AccountEnabled;
use App\Events\Accounts\AccountLoginReset;
use App\Models\User;
use App\Services\Concerns\RunsInTransactions;
use InvalidArgumentException;
use LogicException;

/**
 * Accounts are created, disabled and re-enabled, never deleted (PRD 03
 * D3-11). Super admin accounts are never changed from the screen (D3-49).
 * Only a studio owner account may get a password; every other role gets a
 * PIN (D3-18, TDR-009). A login reset goes through the authentication
 * service, the same as the server command, so it clears the lock and writes
 * `auth.login_reset` (TDR-011).
 */
class AccountService implements AccountServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly UserRepositoryContract $users,
        private readonly ActivityLogServiceContract $activityLog,
        private readonly AuthenticationServiceContract $authentication,
    ) {}

    public function list(bool $withSuperAdmins): array
    {
        return array_values($this->users->accounts($withSuperAdmins)
            ->map(fn (User $user) => new AccountData(
                id: $user->id,
                name: $user->name,
                username: $user->username,
                role: $this->roleName($user),
                loginMethod: $user->password !== null ? LoginMethod::Password : LoginMethod::Pin,
                isActive: $user->is_active,
                isLocked: $user->locked_until !== null && $user->locked_until->isFuture(),
            ))
            ->all());
    }

    public function create(CreateAccountData $data): void
    {
        if ($data->role === Role::SuperAdmin) {
            throw new LogicException('Super admin accounts are not created from the accounts screen.');
        }

        if ($data->method === LoginMethod::Password && $data->role !== Role::StudioOwner) {
            throw new InvalidArgumentException("A [{$data->role->value}] account can only use a PIN.");
        }

        $this->transaction(function () use ($data): void {
            $user = $this->users->create($data->name, $data->username, $data->role, $data->method, $data->secret);

            $this->activityLog->record(new ActivityData(
                action: 'account.created',
                subject: $user,
                new: [
                    'name' => $user->name,
                    'username' => $user->username,
                    'role' => $data->role->value,
                    'method' => $data->method->value,
                ],
            ));

            $this->broadcastAfterCommit(new AccountCreated($user->id));
        });
    }

    public function disable(int $accountId): void
    {
        $this->setActive($accountId, false);
    }

    public function enable(int $accountId): void
    {
        $this->setActive($accountId, true);
    }

    public function resetLogin(ResetAccountLoginData $data): void
    {
        $user = $this->changeableAccount($data->accountId);

        $this->authentication->resetLogin(new ResetLoginData(
            username: $user->username,
            method: $data->method,
            secret: $data->secret,
        ));

        $this->broadcastAfterCommit(new AccountLoginReset($user->id));
    }

    private function setActive(int $accountId, bool $active): void
    {
        $user = $this->changeableAccount($accountId);

        if ($user->is_active === $active) {
            return;
        }

        $this->transaction(function () use ($user, $active): void {
            $this->users->setActive($user, $active);

            $this->activityLog->record(new ActivityData(
                action: $active ? 'account.enabled' : 'account.disabled',
                subject: $user,
                old: ['is_active' => ! $active],
                new: ['is_active' => $active],
            ));

            $this->broadcastAfterCommit($active ? new AccountEnabled($user->id) : new AccountDisabled($user->id));
        });
    }

    /**
     * The account's one role (PRD 03 D3-39), or null when it has none.
     */
    private function roleName(User $user): ?string
    {
        $role = $user->getRoleNames()->first();

        return is_string($role) ? $role : null;
    }

    private function changeableAccount(int $accountId): User
    {
        $user = $this->users->findById($accountId)
            ?? throw new InvalidArgumentException("No account has the id [{$accountId}].");

        if ($user->hasRole(Role::SuperAdmin)) {
            throw new LogicException('Super admin accounts are not changed from the accounts screen.');
        }

        return $user;
    }
}
