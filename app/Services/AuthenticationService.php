<?php

namespace App\Services;

use App\Contracts\Repositories\UserRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\AuthenticationServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\LoginData;
use App\DataTransferObjects\Input\ResetLoginData;
use App\DataTransferObjects\Output\LoginAccountData;
use App\DataTransferObjects\Output\LoginUserData;
use App\Enums\LoginMethod;
use App\Enums\Role;
use App\Exceptions\AccountLockedException;
use App\Models\User;
use App\Services\Concerns\RunsInTransactions;
use Carbon\CarbonInterface;
use Illuminate\Contracts\Hashing\Hasher;
use Illuminate\Support\Facades\Date;
use InvalidArgumentException;

/**
 * Login by PIN or password (PRD 03 D3-16, D3-18, TDR-009):
 *
 * - The typed secret is checked against the account's one login method: its
 *   password if set, otherwise its PIN.
 * - A disabled account is refused before its secret is checked; nothing is counted.
 * - Each wrong try adds one to the account's count; the 5th locks it for
 *   3 minutes. Tries during a lock are refused and not counted. The count goes
 *   back to 0 after a successful login and when the lock ends.
 * - Failed tries and locks are logged here, in the same transaction as the
 *   count (architecture.md §5); log in / log out are logged by listeners.
 */
class AuthenticationService implements AuthenticationServiceContract
{
    use RunsInTransactions;

    public const int MAX_ATTEMPTS = 5;

    public const int LOCK_MINUTES = 3;

    public function __construct(
        private readonly UserRepositoryContract $users,
        private readonly ActivityLogServiceContract $activityLog,
        private readonly Hasher $hasher,
    ) {}

    public function loginOptions(): array
    {
        return array_values($this->users->activeWithoutSuperAdmins()
            ->map(fn (User $user) => new LoginUserData(
                username: $user->username,
                name: $user->name,
            ))
            ->all());
    }

    public function authenticate(LoginData $data): ?User
    {
        $user = $this->users->findByUsername($data->username);

        if ($user === null) {
            $this->activityLog->record(new ActivityData(
                action: 'auth.login_failed',
                new: ['username' => $data->username, 'reason' => 'unknown_username'],
            ));

            return null;
        }

        /** @var User|CarbonInterface|null $outcome */
        $outcome = $this->transaction(fn () => $this->check($user, $data->secret));

        if ($outcome instanceof CarbonInterface) {
            throw new AccountLockedException($this->minutesLeft($outcome));
        }

        return $outcome;
    }

    public function findAccount(string $username): ?LoginAccountData
    {
        $user = $this->users->findByUsername($username);

        if ($user === null) {
            return null;
        }

        return new LoginAccountData(
            username: $user->username,
            name: $user->name,
            canUsePassword: $this->canUsePassword($user),
        );
    }

    public function resetLogin(ResetLoginData $data): void
    {
        $user = $this->users->findByUsername($data->username)
            ?? throw new InvalidArgumentException("No account has the username [{$data->username}].");

        if ($data->method === LoginMethod::Password && ! $this->canUsePassword($user)) {
            throw new InvalidArgumentException("The account [{$data->username}] can only use a PIN.");
        }

        $this->transaction(function () use ($user, $data): void {
            $this->users->resetLogin($user, $data->method, $data->secret);

            $this->activityLog->record(new ActivityData(
                action: 'auth.login_reset',
                subject: $user,
                new: ['method' => $data->method->value],
            ));
        });
    }

    /**
     * @return User|CarbonInterface|null The user to log in, the end of the
     *                                   lock, or null when refused.
     */
    private function check(User $user, string $secret): User|CarbonInterface|null
    {
        if (! $user->is_active) {
            $this->recordFailure($user, 'disabled');

            return null;
        }

        if ($user->locked_until !== null) {
            if ($user->locked_until->isFuture()) {
                return $user->locked_until;
            }

            // The lock has ended: 5 new tries.
            $this->users->clearFailedLoginAttempts($user);
        }

        if ($this->secretMatches($user, $secret)) {
            if ($user->failed_login_attempts > 0) {
                $this->users->clearFailedLoginAttempts($user);
            }

            return $user;
        }

        $attempts = $this->users->addFailedLoginAttempt($user);
        $this->recordFailure($user, 'wrong_secret');

        if ($attempts < self::MAX_ATTEMPTS) {
            return null;
        }

        $until = Date::now()->addMinutes(self::LOCK_MINUTES);
        $this->users->lock($user, $until);

        $this->activityLog->record(new ActivityData(
            action: 'auth.locked',
            causer: $user,
            subject: $user,
            new: ['locked_until' => $until->toIso8601String()],
        ));

        return $until;
    }

    private function secretMatches(User $user, string $secret): bool
    {
        $hash = $user->password ?? $user->pin;

        return $hash !== null && $this->hasher->check($secret, $hash);
    }

    private function recordFailure(User $user, string $reason): void
    {
        $this->activityLog->record(new ActivityData(
            action: 'auth.login_failed',
            causer: $user,
            subject: $user,
            new: ['username' => $user->username, 'reason' => $reason],
        ));
    }

    /**
     * Only the super admin and the studio owner may use a password; every
     * other role, including roles created later, uses a PIN (PRD 03 D3-18,
     * TDR-009).
     */
    private function canUsePassword(User $user): bool
    {
        return $user->hasAnyRole([Role::SuperAdmin->value, Role::StudioOwner->value]);
    }

    private function minutesLeft(CarbonInterface $until): int
    {
        return max(1, (int) ceil(Date::now()->diffInSeconds($until) / 60));
    }
}
