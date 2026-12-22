import type { LucideIcon } from 'lucide-react';
import { Lock, ShieldCheck, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { roleMeta, roleName } from './labels';
import type { Role } from './types';

type Props = {
    roles: Role[];
    selectedId: number | null;
    onSelect: (role: Role) => void;
};

/**
 * The roles, each with its kind and accounts count; the chosen one is marked
 * like the sidebar's current screen (Roles design, DS-27).
 */
export function RoleList({ roles, selectedId, onSelect }: Props) {
    const { t } = useTranslation();

    return (
        <nav
            aria-label={t('roles.screen.roles')}
            className="flex max-w-80 flex-[1_1_260px] flex-col gap-0.5 rounded-xl border bg-card p-2 text-card-foreground shadow-xs"
            data-test="role-list"
        >
            {roles.map((role) => {
                const current = role.id === selectedId;
                const Icon: LucideIcon = role.fixed
                    ? Lock
                    : role.builtIn
                      ? ShieldCheck
                      : User;

                return (
                    <button
                        key={role.id}
                        type="button"
                        onClick={() => onSelect(role)}
                        aria-current={current ? 'true' : undefined}
                        data-active={current}
                        data-test={`role-${role.name}`}
                        className={cn(
                            'relative flex w-full items-start gap-2 rounded-md px-3 py-2.5 text-start text-sm outline-hidden hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
                            current &&
                                'bg-accent before:absolute before:inset-y-2 before:-start-2 before:w-[3px] before:rounded-full before:bg-brand',
                        )}
                    >
                        <Icon
                            className={cn(
                                'mt-0.5 size-5 shrink-0',
                                current && 'text-primary dark:text-brand-400',
                            )}
                            aria-hidden="true"
                        />
                        <span className="flex min-w-0 grow flex-col">
                            <span className="font-semibold wrap-anywhere">
                                {roleName(t, role)}
                            </span>
                            <span
                                className={cn(
                                    'text-xs text-muted-foreground',
                                    current && 'font-semibold',
                                )}
                            >
                                {roleMeta(t, role)}
                            </span>
                        </span>
                    </button>
                );
            })}
        </nav>
    );
}
