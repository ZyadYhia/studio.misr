<?php

namespace App\Repositories;

use App\Contracts\Repositories\UserRepositoryContract;
use App\Enums\Locale;
use App\Enums\Theme;
use App\Models\User;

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
}
