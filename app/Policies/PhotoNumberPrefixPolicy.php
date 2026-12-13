<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Checks permissions, never role names (TDR-010). The super admin passes
 * before this runs (AppServiceProvider).
 */
class PhotoNumberPrefixPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageSettings);
    }
}
