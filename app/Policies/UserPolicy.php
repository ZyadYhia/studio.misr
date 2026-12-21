<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;

/**
 * Who may manage which accounts on the accounts screen (PRD 03 D3-11, D3-14,
 * D3-26, D3-28, D3-31, D3-32, D3-34, D3-35, D3-47). Checks the user's
 * permissions; the account being changed is told apart by its role, since
 * studio owner accounts have their own rules. The super admin passes before
 * this runs (AppServiceProvider), so super admin accounts are protected in
 * the Form Requests (D3-49, TDR-010).
 */
class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ManageStaffAccounts);
    }

    /**
     * Creating an account with the given built-in role. Super admin accounts
     * and roles created later are not created here (T-017).
     */
    public function create(User $user, Role $role): bool
    {
        return match ($role) {
            Role::Staff => $user->hasPermissionTo(Permission::ManageStaffAccounts),
            Role::StudioOwner => $user->hasPermissionTo(Permission::CreateOwnerAccounts),
            Role::Client => $user->hasPermissionTo(Permission::CreateClientAccounts),
            Role::SuperAdmin => false,
        };
    }

    /**
     * Giving a new account a role created later (PRD 03 D3-39).
     */
    public function createWithLaterRole(User $user): bool
    {
        return $user->hasPermissionTo(Permission::AssignRoles);
    }

    /**
     * Changing an existing account's role (PRD 03 D3-39, D3-56).
     */
    public function changeRole(User $user, User $account): bool
    {
        return $user->hasPermissionTo(Permission::AssignRoles);
    }

    /**
     * Resetting the login of, disabling and re-enabling an account: studio
     * owner accounts by the super admin only (D3-28, D3-31, D3-34); staff,
     * "عميل" and later-role accounts like staff (D3-26, D3-32, D3-47).
     */
    public function manage(User $user, User $account): bool
    {
        return $account->hasRole(Role::StudioOwner)
            ? $user->hasPermissionTo(Permission::ManageOwnerAccountStatus)
            : $user->hasPermissionTo(Permission::ManageStaffAccounts);
    }
}
