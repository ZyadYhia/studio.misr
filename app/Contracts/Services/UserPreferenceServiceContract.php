<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\UpdateLocaleData;
use App\DataTransferObjects\Input\UpdateThemeData;

/**
 * Saves the logged-in user's own display preferences. Not logged in the
 * activity history: they are personal preferences, not business actions (TDR-011).
 */
interface UserPreferenceServiceContract
{
    public function updateTheme(UpdateThemeData $data): void;

    public function updateLocale(UpdateLocaleData $data): void;
}
