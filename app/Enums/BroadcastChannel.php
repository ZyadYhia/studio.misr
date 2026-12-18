<?php

namespace App\Enums;

/**
 * The private live-update channels, one per data area (TDR-018 channel
 * table). Each channel is authorised by the permission(s) that view its data,
 * never by role name (TDR-010); "عميل" has none of them, so it joins none.
 *
 * Events broadcast on `new PrivateChannel(BroadcastChannel::X->value)`, and
 * pages subscribe with the `useLiveReload` hook (T-007).
 */
enum BroadcastChannel: string
{
    case Entries = 'entries';
    case Accounts = 'accounts';
    case Settings = 'settings';
    case BackupStatus = 'backup-status';
    case History = 'history';
    case Roles = 'roles';

    /**
     * A user may join the channel when they have any one of these: every
     * permission whose screen shows the channel's data, so a role created
     * later gets the updates for every screen it can open (TDR-018, widened
     * 2026-12-16).
     *
     * @return non-empty-list<Permission>
     */
    public function permissions(): array
    {
        return match ($this) {
            self::Entries => [
                Permission::AddPhotoNumber,
                Permission::SearchAndCopy,
                Permission::MarkPrinted,
                Permission::ViewPrintingReport,
                Permission::CorrectOwnRecentPhotoNumber,
                Permission::CorrectAnyPhotoNumber,
                Permission::EditRecentEntry,
                Permission::EditAnyEntry,
            ],
            self::Accounts => [
                Permission::ManageStaffAccounts,
                Permission::CreateOwnerAccounts,
                Permission::CreateClientAccounts,
                Permission::ManageOwnerAccountStatus,
                Permission::AssignRoles,
            ],
            self::Settings => [Permission::ManageSettings, Permission::AddPhotoNumber],
            self::BackupStatus => [Permission::SeeBackupStatus],
            self::History => [Permission::ViewActivityHistory],
            self::Roles => [Permission::ManageRoles, Permission::AssignRoles],
        };
    }
}
