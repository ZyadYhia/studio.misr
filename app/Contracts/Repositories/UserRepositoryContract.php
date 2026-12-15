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
}
