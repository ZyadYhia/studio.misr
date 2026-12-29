<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Checks permissions, never role names (TDR-010). The super admin passes
 * before this runs (AppServiceProvider). "Enter customer data" opens the
 * customer form, for the "عميل" tablet account and the staff PCs alike
 * (PRD 01 D1-23, PRD 03 D3-8). Entries are never deleted (PRD 00 D12).
 */
class EntryPolicy
{
    public function create(User $user): bool
    {
        return $user->hasPermissionTo(Permission::EnterCustomerData);
    }

    /**
     * "Search and copy" (PRD 03 permission table; PRD 02 D2-30).
     */
    public function search(User $user): bool
    {
        return $user->hasPermissionTo(Permission::SearchAndCopy);
    }

    /**
     * "See customer mobile" (PRD 03 permission table; PRD 02 D2-57 j).
     */
    public function seeMobile(User $user): bool
    {
        return $user->hasPermissionTo(Permission::SeeCustomerMobile);
    }

    /**
     * Opens the edit screen: any of the four edit and correct permissions
     * (PRD 02 D2-59 a, b). What is open on it follows each one, and the
     * 10 minutes are the service's (architecture.md §5).
     */
    public function edit(User $user): bool
    {
        return $user->hasAnyPermission([
            Permission::EditRecentEntry,
            Permission::EditAnyEntry,
            Permission::CorrectOwnRecentPhotoNumber,
            Permission::CorrectAnyPhotoNumber,
        ]);
    }

    /**
     * "Edit entry data (within 10 min)" (PRD 03 permission table).
     */
    public function editRecent(User $user): bool
    {
        return $user->hasPermissionTo(Permission::EditRecentEntry);
    }

    /**
     * "Edit entry data (any time)" (PRD 03 permission table).
     */
    public function editAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::EditAnyEntry);
    }

    /**
     * "Mark printed / set back to not printed" (PRD 03 permission table).
     */
    public function markPrinted(User $user): bool
    {
        return $user->hasPermissionTo(Permission::MarkPrinted);
    }
}
