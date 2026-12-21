<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Checks permissions, never role names (TDR-010). The super admin passes
 * before this runs (AppServiceProvider). Only "Create roles and permissions"
 * opens the roles screen and changes roles (PRD 03 D3-9); the protected
 * built-in roles are checked in the Form Requests and the service.
 */
class RolePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageRoles);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageRoles);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageRoles);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageRoles);
    }
}
