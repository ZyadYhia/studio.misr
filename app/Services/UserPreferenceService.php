<?php

namespace App\Services;

use App\Contracts\Repositories\UserRepositoryContract;
use App\Contracts\Services\UserPreferenceServiceContract;
use App\DataTransferObjects\Input\UpdateLocaleData;
use App\DataTransferObjects\Input\UpdateThemeData;
use App\Models\User;
use Illuminate\Contracts\Auth\Guard;
use LogicException;

/**
 * The light/dark choice and the language, saved on the user's account so they
 * follow the user on any device (DS-6, PRD 00 D21). The "عميل" tablet's
 * temporary language never reaches this service (TDR-013).
 */
class UserPreferenceService implements UserPreferenceServiceContract
{
    public function __construct(
        private readonly UserRepositoryContract $users,
        private readonly Guard $auth,
    ) {}

    public function updateTheme(UpdateThemeData $data): void
    {
        $this->users->updateTheme($this->currentUser(), $data->theme);
    }

    public function updateLocale(UpdateLocaleData $data): void
    {
        $this->users->updateLocale($this->currentUser(), $data->locale);
    }

    private function currentUser(): User
    {
        $user = $this->auth->user();

        if (! $user instanceof User) {
            throw new LogicException('Preferences are saved only for a logged-in user.');
        }

        return $user;
    }
}
