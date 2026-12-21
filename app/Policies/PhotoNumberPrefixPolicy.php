<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Checks permissions, never role names (TDR-010). The super admin passes
 * before this runs (AppServiceProvider). Only "Manage system settings" may
 * see or change the prefixes (PRD 02 D2-38, PRD 03).
 */
class PhotoNumberPrefixPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageSettings);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageSettings);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageSettings);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageSettings);
    }
}
