<?php

namespace App\Repositories;

use App\Contracts\Repositories\UserRepositoryContract;
use App\Enums\Locale;
use App\Enums\LoginMethod;
use App\Enums\Role;
use App\Enums\Theme;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

class UserRepository implements UserRepositoryContract
{
    public function updateTheme(User $user, ?Theme $theme): void
    {
        $user->update(['theme' => $theme]);
    }

    public function updateLocale(User $user, Locale $locale): void
    {
        $user->update(['locale' => $locale]);
    }

    public function findByUsername(string $username): ?User
    {
        return User::query()->where('username', $username)->first();
    }

    public function activeWithoutSuperAdmins(): Collection
    {
        return User::query()
            ->where('is_active', true)
            ->withoutRole(Role::SuperAdmin->value)
            ->orderBy('name')
            ->get();
    }

    public function addFailedLoginAttempt(User $user): int
    {
        $user->increment('failed_login_attempts');

        return $user->failed_login_attempts;
    }

    public function lock(User $user, CarbonInterface $until): void
    {
        $user->forceFill(['locked_until' => $until])->save();
    }

    public function clearFailedLoginAttempts(User $user): void
    {
        $user->forceFill([
            'failed_login_attempts' => 0,
            'locked_until' => null,
        ])->save();
    }

    public function resetLogin(User $user, LoginMethod $method, string $secret): void
    {
        $user->forceFill([
            'pin' => $method === LoginMethod::Pin ? $secret : null,
            'password' => $method === LoginMethod::Password ? $secret : null,
            'failed_login_attempts' => 0,
            'locked_until' => null,
        ])->save();
    }
}
