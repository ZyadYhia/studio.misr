<?php

namespace App\Services;

use App\Contracts\Repositories\UserRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\AuthenticationServiceContract;
use App\Contracts\Services\OwnAccountServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\ChangeOwnLoginData;
use App\DataTransferObjects\Input\UpdateOwnProfileData;
use App\DataTransferObjects\Output\OwnAccountData;
use App\Enums\LoginMethod;
use App\Events\Accounts\AccountLoginChanged;
use App\Events\Accounts\AccountProfileUpdated;
use App\Models\User;
use App\Services\Concerns\RunsInTransactions;
use Illuminate\Contracts\Auth\Guard;
use InvalidArgumentException;
use LogicException;

/**
 * The logged-in user's own account (PRD 03 D3-29, D3-30, D3-33, D3-60).
 * Only super admin and studio owner accounts may use a password (D3-18,
 * TDR-009). Each change and its activity row are saved together, then
 * broadcast on the `accounts` channel (TDR-011, TDR-018).
 */
class OwnAccountService implements OwnAccountServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly UserRepositoryContract $users,
        private readonly ActivityLogServiceContract $activityLog,
        private readonly AuthenticationServiceContract $authentication,
        private readonly Guard $auth,
    ) {}

    public function show(): OwnAccountData
    {
        $user = $this->currentUser();

        return new OwnAccountData(
            name: $user->name,
            username: $user->username,
            loginMethod: $this->loginMethod($user),
            canUsePassword: $this->authentication->canUsePassword($user),
        );
    }

    public function updateProfile(UpdateOwnProfileData $data): void
    {
        $user = $this->currentUser();

        $old = [];
        $new = [];

        foreach (['name' => $data->name, 'username' => $data->username] as $field => $value) {
            if ($user->{$field} !== $value) {
                $old[$field] = $user->{$field};
                $new[$field] = $value;
            }
        }

        if ($new === []) {
            return;
        }

        $this->transaction(function () use ($user, $data, $old, $new): void {
            $this->users->updateProfile($user, $data->name, $data->username);

            $this->activityLog->record(new ActivityData(
                action: 'account.profile_updated',
                subject: $user,
                old: $old,
                new: $new,
            ));

            $this->broadcastAfterCommit(new AccountProfileUpdated($user->id));
        });
    }

    public function changeLogin(ChangeOwnLoginData $data): void
    {
        $user = $this->currentUser();

        if ($data->method === LoginMethod::Password && ! $this->authentication->canUsePassword($user)) {
            throw new InvalidArgumentException("The account [{$user->username}] can only use a PIN.");
        }

        $old = $this->loginMethod($user);

        $this->transaction(function () use ($user, $data, $old): void {
            $this->users->resetLogin($user, $data->method, $data->secret);

            // The method only: the PIN or password is never logged (TDR-011).
            $this->activityLog->record(new ActivityData(
                action: 'account.login_changed',
                subject: $user,
                old: ['method' => $old->value],
                new: ['method' => $data->method->value],
            ));

            $this->broadcastAfterCommit(new AccountLoginChanged($user->id));
        });
    }

    /**
     * An account has exactly one of `pin` / `password` set (TDR-009).
     */
    private function loginMethod(User $user): LoginMethod
    {
        return $user->password !== null ? LoginMethod::Password : LoginMethod::Pin;
    }

    private function currentUser(): User
    {
        $user = $this->auth->user();

        if (! $user instanceof User) {
            throw new LogicException('Own account settings are only for a logged-in user.');
        }

        return $user;
    }
}
