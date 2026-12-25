<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * "Add photo number" (PRD 03 permission table): on the staff entry form
 * (PRD 01 D1-17) and on the waiting list (T-011). The super admin passes
 * before this runs (TDR-010).
 */
class PhotoNumberPolicy
{
    public function create(User $user): bool
    {
        return $user->hasPermissionTo(Permission::AddPhotoNumber);
    }
}
