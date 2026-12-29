<?php

namespace App\Enums;

/**
 * The action types of the activity history's filter (PRD 03 D3-51), in the
 * order the Activity history design lists them, then the roles group added
 * in T-017. Each group covers one or more
 * action keys that ActivityLogService records (TDR-011); a group also gives
 * the row's badge colour (design-system.md DS-33).
 *
 * The task that records a new action puts its key in its group here and
 * translates it in `lang/{ar,en}/activity.php`. The entry groups are filled
 * by T-010, T-011, T-014 and T-025.
 */
enum ActivityGroup: string
{
    case EntryCreated = 'entry_created';
    case PhotoNumberAdded = 'photo_number_added';
    case PhotoNumberCorrected = 'photo_number_corrected';
    case EntryEdited = 'entry_edited';
    case MarkedPrinted = 'marked_printed';
    case SetNotPrinted = 'set_not_printed';
    case SettingsChanged = 'settings_changed';
    case LogInAndOut = 'log_in_and_out';
    case FailedLogin = 'failed_login';
    case AccountLocked = 'account_locked';
    case BackupFailed = 'backup_failed';
    case Accounts = 'accounts';
    case RolesAndPermissions = 'roles_and_permissions';

    /**
     * The action keys in this group.
     *
     * @return list<string>
     */
    public function actions(): array
    {
        return match ($this) {
            self::EntryCreated => ['entry.created'],
            self::PhotoNumberAdded => ['photo_number.added'],
            self::PhotoNumberCorrected => ['photo_number.corrected'],
            self::EntryEdited => ['entry.edited'],
            self::MarkedPrinted => ['entry.printed'],
            self::SetNotPrinted => ['entry.set_not_printed'],
            self::SettingsChanged => [
                'photo_number_prefix.created',
                'photo_number_prefix.updated',
                'photo_number_prefix.deleted',
                'photo_number_prefix.default_set',
            ],
            self::LogInAndOut => ['auth.logged_in', 'auth.logged_out'],
            self::FailedLogin => ['auth.login_failed'],
            self::AccountLocked => ['auth.locked'],
            self::BackupFailed => ['backup.failed', 'backup.upload_failed'],
            self::Accounts => ['account.created', 'account.disabled', 'account.enabled', 'auth.login_reset', 'account.role_changed', 'account.profile_updated', 'account.login_changed'],
            self::RolesAndPermissions => ['role.created', 'role.permissions_changed', 'role.renamed', 'role.deleted'],
        };
    }

    /**
     * The group an action key belongs to, if any.
     */
    public static function forAction(string $action): ?self
    {
        foreach (self::cases() as $group) {
            if (in_array($action, $group->actions(), true)) {
                return $group;
            }
        }

        return null;
    }
}
