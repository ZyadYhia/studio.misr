<?php

namespace App\Navigation;

use App\Enums\Role;
use App\Enums\Screen;
use App\Models\User;

/**
 * Which screens a user may open, and where they land (PRD 03 D3-41,
 * design-system.md DS-25). The menu is built from permissions, never role
 * names (TDR-010); the two role-name exceptions recorded in TDR-010 are the
 * "عميل" tablet account and the built-in roles' landing page. It only hides
 * and picks pages: every route still checks its own permission
 * (architecture.md §5).
 */
class Navigation
{
    /**
     * The "عميل" tablet account: the customer form only (PRD 01 D1-23, PRD 03 D3-8).
     */
    public function isTabletOnly(User $user): bool
    {
        return $user->hasRole(Role::Client);
    }

    /**
     * The menu screens the user may open, in menu order. "عميل" has no menu.
     *
     * @return list<Screen>
     */
    public function screens(User $user): array
    {
        if ($this->isTabletOnly($user)) {
            return [];
        }

        return array_values(array_filter(
            Screen::cases(),
            fn (Screen $screen): bool => $user->can($screen->permission()->value),
        ));
    }

    /**
     * The page after login and at "/": the built-in role's page when the user
     * may open it, otherwise the first menu screen they may open; null when
     * they may open none.
     */
    public function landing(User $user): ?Screen
    {
        if ($this->isTabletOnly($user)) {
            return Screen::CustomerEntry;
        }

        $screens = $this->screens($user);

        foreach (Role::cases() as $role) {
            if ($user->hasRole($role) && in_array(Screen::landingFor($role), $screens, true)) {
                return Screen::landingFor($role);
            }
        }

        return $screens[0] ?? null;
    }

    /**
     * Whether the user menu shows "My account settings": either own-account
     * permission (PRD 03 D3-60). "عميل" has none (D3-33).
     */
    public function hasOwnAccount(User $user): bool
    {
        return ! $this->isTabletOnly($user) && $user->can('viewOwnAccount', User::class);
    }

    public function landingUrl(User $user): ?string
    {
        $landing = $this->landing($user);

        return $landing === null ? null : route($landing->value, absolute: false);
    }
}
