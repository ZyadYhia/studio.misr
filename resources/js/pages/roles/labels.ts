import type { TFunction } from 'i18next';
import { roleLabel } from '@/lib/roles';
import type { Role } from './types';

/** «أساسي · 4 حسابات» / "Built-in · 4 accounts", as the Roles design shows. */
export function roleMeta(t: TFunction, role: Role): string {
    const kind = role.builtIn
        ? t('roles.screen.built_in')
        : t('roles.screen.custom');
    const count = role.accountsCount;
    const accounts =
        count === 0
            ? t('roles.screen.accounts.none')
            : count === 1
              ? t('roles.screen.accounts.one')
              : t('roles.screen.accounts.many', { count });

    return `${kind} · ${accounts}`;
}

export function roleName(t: TFunction, role: Role): string {
    return roleLabel(t, role.name);
}
