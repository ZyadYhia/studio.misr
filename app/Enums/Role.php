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
}
