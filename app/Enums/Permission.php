<?php

namespace App\Enums;

/**
 * Every permission in PRD 03's permission table (§2). A new permission is
 * added here together with the feature that checks it (D3-37).
 * "Delete entries" is not a permission: nobody may do it, so the feature
 * does not exist (TDR-010).
 */
enum Permission: string
{
    case EnterCustomerData = 'entries.create';
    case AddPhotoNumber = 'photo_numbers.add';
    case CorrectOwnRecentPhotoNumber = 'photo_numbers.correct_own_recent';
    case CorrectAnyPhotoNumber = 'photo_numbers.correct_any';
    case SearchAndCopy = 'entries.search';
    case SeeCustomerMobile = 'entries.see_mobile';
    case MarkPrinted = 'entries.mark_printed';
    case EditRecentEntry = 'entries.edit_recent';
    case EditAnyEntry = 'entries.edit_any';
    case ViewPrintingReport = 'reports.printing.view';
    case ManageSettings = 'settings.manage';
    case ManageStaffAccounts = 'accounts.staff.manage';
    case CreateOwnerAccounts = 'accounts.owner.create';
    case CreateClientAccounts = 'accounts.client.create';
    case ManageOwnerAccountStatus = 'accounts.owner.status';
    case ChangeOwnLoginMethod = 'own_account.login_method';
    case EditOwnProfile = 'own_account.profile';
    case ManageRoles = 'roles.manage';
    case AssignRoles = 'roles.assign';
    case ChangeSystemCore = 'system.core';
    case ViewMonitoring = 'system.monitoring';
    case ViewActivityHistory = 'activity_log.view';
    case SeeBackupStatus = 'backups.status';
    case LogInTablet = 'tablet.log_in';

    /**
     * The checklist group of a permission the roles screen can give to a role
     * (PRD 03 D3-55). Null for the five permissions only the super admin has
     * (D3-9): no role can be given them.
     */
    public function group(): ?PermissionGroup
    {
        return match ($this) {
            self::EnterCustomerData,
            self::AddPhotoNumber,
            self::CorrectOwnRecentPhotoNumber,
            self::CorrectAnyPhotoNumber,
            self::SearchAndCopy,
            self::SeeCustomerMobile,
            self::MarkPrinted,
            self::EditRecentEntry,
            self::EditAnyEntry,
            self::LogInTablet => PermissionGroup::DailyWork,
            self::ViewPrintingReport,
            self::ManageSettings,
            self::ManageStaffAccounts,
            self::CreateOwnerAccounts,
            self::CreateClientAccounts,
            self::ViewActivityHistory,
            self::SeeBackupStatus => PermissionGroup::Management,
            self::ChangeOwnLoginMethod,
            self::EditOwnProfile => PermissionGroup::OwnAccount,
            self::ManageOwnerAccountStatus,
            self::ManageRoles,
            self::AssignRoles,
            self::ChangeSystemCore,
            self::ViewMonitoring => null,
        };
    }

    /**
     * The 19 permissions a role can be given, in the Roles & permissions
     * design's order (PRD 03 D3-55).
     *
     * @return list<self>
     */
    public static function assignable(): array
    {
        return array_values(array_filter(self::cases(), fn (self $permission): bool => $permission->group() !== null));
    }

    /**
     * The permissions each built-in role gets (PRD 03 §2). The super admin
     * passes every check without them (TDR-010).
     *
     * @return list<self>
     */
    public static function forRole(Role $role): array
    {
        $staff = [
            self::EnterCustomerData,
            self::AddPhotoNumber,
            self::CorrectOwnRecentPhotoNumber,
            self::SearchAndCopy,
            self::SeeCustomerMobile,
            self::MarkPrinted,
            self::EditRecentEntry,
            self::EditOwnProfile,
            self::LogInTablet,
        ];

        return match ($role) {
            Role::SuperAdmin => self::cases(),
            Role::StudioOwner => [
                ...$staff,
                self::CorrectAnyPhotoNumber,
                self::EditAnyEntry,
                self::ViewPrintingReport,
                self::ManageSettings,
                self::ManageStaffAccounts,
                self::CreateOwnerAccounts,
                self::CreateClientAccounts,
                self::ChangeOwnLoginMethod,
                self::ViewActivityHistory,
                self::SeeBackupStatus,
            ],
            Role::Staff => $staff,
            Role::Client => [self::EnterCustomerData],
        };
    }
}
