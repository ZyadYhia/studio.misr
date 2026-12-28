import type { TFunction } from 'i18next';
import { roleLabel } from '@/lib/roles';
import type { ActivityChange, ActivityGroup, ActivityRow } from './types';

/**
 * The action groups in the order of the Activity history design, then the
 * roles group added in T-017 (PRD 03 D3-51).
 */
export const ACTIVITY_GROUPS: readonly ActivityGroup[] = [
    'entry_created',
    'photo_number_added',
    'photo_number_corrected',
    'entry_edited',
    'marked_printed',
    'set_not_printed',
    'settings_changed',
    'log_in_and_out',
    'failed_login',
    'account_locked',
    'backup_failed',
    'accounts',
    'roles_and_permissions',
];

const OUTLINE = '';

/** Each group's badge colour (design-system.md DS-33, DS-13). */
const GROUP_BADGE: Record<ActivityGroup, string> = {
    entry_created:
        'border-transparent bg-status-waiting-photo-number text-status-waiting-photo-number-foreground',
    photo_number_added: OUTLINE,
    photo_number_corrected:
        'border-transparent bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground',
    entry_edited:
        'border-transparent bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground',
    marked_printed:
        'border-transparent bg-status-printed text-status-printed-foreground',
    set_not_printed:
        'border-transparent bg-status-not-printed text-status-not-printed-foreground',
    settings_changed: OUTLINE,
    log_in_and_out: OUTLINE,
    failed_login:
        'border-transparent bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground',
    account_locked:
        'border-transparent bg-status-locked-account text-status-locked-account-foreground',
    backup_failed:
        'border-transparent bg-status-failed-backup text-status-failed-backup-foreground',
    accounts: OUTLINE,
    roles_and_permissions: OUTLINE,
};

export function badgeClass(group: ActivityGroup | null): string {
    return group === null ? OUTLINE : GROUP_BADGE[group];
}

/** The action's own name (TDR-013); an action without one shows its key. */
export function actionLabel(t: TFunction, action: string): string {
    return t(`activity.actions.${action}`, { defaultValue: action });
}

/** Who did it, or «النظام» for rows with no user (PRD 03 D3-52). */
export function whoLabel(t: TFunction, row: ActivityRow): string {
    return row.userName ?? t('activity.system');
}

export function whoRole(t: TFunction, row: ActivityRow): string {
    return row.userName === null
        ? t('activity.automatic')
        : roleLabel(t, row.role);
}

export function subjectLabel(t: TFunction, row: ActivityRow): string {
    if (row.subjectName !== null) {
        return row.subjectName;
    }

    // A role row: the role's name, a built-in one translated (D3-53, T-017).
    if (row.subjectRole !== null) {
        return roleLabel(t, row.subjectRole);
    }

    return row.subjectLabel === null
        ? '—'
        : t(`activity.subjects.${row.subjectLabel}`);
}

export function fieldLabel(t: TFunction, field: string): string {
    return t(`activity.fields.${field}`, { defaultValue: field });
}

// Fields whose values are fixed keys, translated; every other value is free
// text shown as stored (PRD 03 D3-53).
const TRANSLATED_VALUES = new Set([
    'method',
    'is_active',
    'is_default',
    'reason',
    'print_status',
]);

export function valueLabel(
    t: TFunction,
    change: ActivityChange,
    value: string | null,
): string {
    if (value === null || value === '') {
        return '—';
    }

    if (change.field === 'role') {
        return roleLabel(t, value);
    }

    if (change.field === 'permissions') {
        return listLabel(t, value, (name) =>
            t(`roles.permissions.${name}`, { defaultValue: name }),
        );
    }

    if (change.field === 'photo_numbers') {
        return listLabel(t, value, (number) => number);
    }

    return TRANSLATED_VALUES.has(change.field)
        ? t(`activity.values.${change.field}.${value}`, { defaultValue: value })
        : value;
}

/**
 * A value stored as a JSON list, joined with «، » / ", " (D3-53): a role's
 * permissions, each by its label from the Roles design (T-017), or the photo
 * numbers whose print status changed (T-025).
 */
function listLabel(
    t: TFunction,
    value: string,
    itemLabel: (item: string) => string,
): string {
    let names: unknown;

    try {
        names = JSON.parse(value);
    } catch {
        return value;
    }

    if (!Array.isArray(names)) {
        return value;
    }

    const labels = names
        .filter((name): name is string => typeof name === 'string')
        .map(itemLabel);

    return labels.length === 0
        ? '—'
        : labels.join(t('activity.list_separator'));
}
