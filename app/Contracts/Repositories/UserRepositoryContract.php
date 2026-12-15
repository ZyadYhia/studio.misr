<?php

namespace App\Contracts\Repositories;

use App\Enums\Locale;
use App\Enums\Theme;
use App\Models\User;

interface UserRepositoryContract
{
    public function updateTheme(User $user, ?Theme $theme): void;

    public function updateLocale(User $user, Locale $locale): void;
}
