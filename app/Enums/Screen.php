<?php

namespace App\Enums;

/**
 * The screens in the PC sidebar, in menu order (design-system.md DS-25), each
 * with its route name (architecture.md §4 "Screen URLs") and the permission
 * that opens it (PRD 03 permission table). The menu order also picks the
 * landing page of a role created later (PRD 03 D3-41).
 */
enum Screen: string
{
    case CustomerEntry = 'entries.create';
    case WaitingForPhotoNumber = 'entries.waiting';
    case ReadyForPrinting = 'entries.ready';
    case Search = 'search.index';
    case PrintingReport = 'reports.printing';
    case ActivityHistory = 'activity.index';
    case Settings = 'photo-number-prefixes.index';
    case Accounts = 'accounts.index';
    case RolesAndPermissions = 'roles.index';

    public function permission(): Permission
    {
        return match ($this) {
            self::CustomerEntry => Permission::EnterCustomerData,
            self::WaitingForPhotoNumber => Permission::AddPhotoNumber,
            self::ReadyForPrinting => Permission::MarkPrinted,
            self::Search => Permission::SearchAndCopy,
            self::PrintingReport => Permission::ViewPrintingReport,
            self::ActivityHistory => Permission::ViewActivityHistory,
            self::Settings => Permission::ManageSettings,
            self::Accounts => Permission::ManageStaffAccounts,
            self::RolesAndPermissions => Permission::ManageRoles,
        };
    }

    /**
     * The landing page of each built-in role (PRD 03 D3-41). Roles created
     * later have none and land on their first allowed menu screen. Picking a
     * page by role name is an exception recorded in TDR-010.
     */
    public static function landingFor(Role $role): self
    {
        return match ($role) {
            Role::Staff => self::WaitingForPhotoNumber,
            Role::StudioOwner, Role::SuperAdmin => self::PrintingReport,
            Role::Client => self::CustomerEntry,
        };
    }
}
