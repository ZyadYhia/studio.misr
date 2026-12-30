<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Who may open the printing report: the permission "View printing report"
 * (PRD 00 D16, PRD 03 permission table). The super admin passes before this
 * runs (TDR-010).
 */
class PrintEventPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::ViewPrintingReport);
    }
}
