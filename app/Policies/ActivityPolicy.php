<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Who may view the activity history: the permission "View edit history"
 * (PRD 03 D3-23). The super admin passes before this runs (TDR-010). Rows
 * are never changed or removed, so there are no other abilities.
 */
class ActivityPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ViewActivityHistory);
    }
}
