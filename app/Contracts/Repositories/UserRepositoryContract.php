<?php

namespace App\Contracts\Repositories;

use App\Enums\Locale;
use App\Enums\LoginMethod;
use App\Enums\Theme;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

interface UserRepositoryContract
{
    public function updateTheme(User $user, ?Theme $theme): void;

    public function updateLocale(User $user, Locale $locale): void;

    public function findByUsername(string $username): ?User;

    /**
     * Active users without the super admin role, by name (PRD 03 D3-20).
     *
     * @return Collection<int, User>
     */
    public function activeWithoutSuperAdmins(): Collection;

    /**
     * Adds one wrong try and returns the new count.
     */
    public function addFailedLoginAttempt(User $user): int;

    public function lock(User $user, CarbonInterface $until): void;

    /**
     * Sets the wrong-try count back to 0 and removes any lock.
     */
    public function clearFailedLoginAttempts(User $user): void;

    /**
     * Sets the new PIN or password (hashed by the model), clears the other
     * one, and removes any lock (TDR-009).
     */
    public function resetLogin(User $user, LoginMethod $method, string $secret): void;

    /**
     * Every account with its role, oldest first, for the accounts screen;
     * super admin accounts only when asked (PRD 03 D3-49).
     *
     * @return Collection<int, User>
     */
    public function accounts(bool $withSuperAdmins): Collection;

    public function findById(int $id): ?User;

    /**
     * Creates an account with one login method (the secret is hashed by the
     * model) and gives it its role by its stored name (TDR-009, TDR-010).
     */
    public function create(string $name, string $username, string $role, LoginMethod $method, string $secret): User;

    /**
     * Gives the account this one role instead of its current one (PRD 03
     * D3-39) and clears spatie's permission cache.
     */
    public function changeRole(User $user, string $role): void;

    public function setActive(User $user, bool $active): void;

    /**
     * Saves the account's own name and username (PRD 03 D3-33).
     */
    public function updateProfile(User $user, string $name, string $username): void;
}
