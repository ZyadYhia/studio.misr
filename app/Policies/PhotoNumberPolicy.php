<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\User;

/**
 * Adding and correcting photo numbers (PRD 03 permission table). The super
 * admin passes before this runs (TDR-010). A photo number is never removed
 * (PRD 02 D2-43).
 */
class PhotoNumberPolicy
{
    /**
     * "Add photo number": on the staff entry form (PRD 01 D1-17), the waiting
     * list (T-011) and the edit screen (PRD 02 D2-59 f).
     */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo(Permission::AddPhotoNumber);
    }

    /**
     * "Correct a photo number they added (within 10 min)" (PRD 02 D2-4).
     */
    public function correctOwnRecent(User $user): bool
    {
        return $user->hasPermissionTo(Permission::CorrectOwnRecentPhotoNumber);
    }

    /**
     * "Correct any photo number (any time)" (PRD 02 D2-35).
     */
    public function correctAny(User $user): bool
    {
        return $user->hasPermissionTo(Permission::CorrectAnyPhotoNumber);
    }
}
