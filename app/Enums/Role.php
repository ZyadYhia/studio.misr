<?php

namespace App\Enums;

/**
 * The built-in roles (PRD 03). Roles created later by the super admin live
 * only in the database (D3-37); code checks permissions, never role names
 * (TDR-010), except for the super admin bypass.
 */
enum Role: string
{
    case SuperAdmin = 'super_admin';
    case StudioOwner = 'studio_owner';
    case Staff = 'staff';
    case Client = 'client';

    /**
     * Whether a stored role name is one of the built-in roles: they can't be
     * renamed or removed (PRD 03 D3-40; TDR-010, fifth role-name exception).
     */
    public static function isBuiltInName(string $name): bool
    {
        return self::tryFrom($name) !== null;
    }

    /**
     * Whether a stored role name is the super admin or "عميل" role: their
     * permissions never change (PRD 03 D3-38; TDR-010, fifth role-name exception).
     */
    public static function isFixedName(string $name): bool
    {
        return in_array(self::tryFrom($name), [self::SuperAdmin, self::Client], true);
    }
}
