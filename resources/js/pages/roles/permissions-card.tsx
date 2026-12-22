import { router } from '@inertiajs/react';
import { Check, Lock, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { update as updatePermissions } from '@/routes/roles/permissions';
import { roleMeta, roleName } from './labels';
import type { PermissionGroup, Role } from './types';

type Props = {
    role: Role;
    groups: PermissionGroup[];
    deleteError?: string;
    onRename: () => void;
    onDelete: () => void;
};

/**
 * One role's permissions, ticked in the design's three groups and saved
 * together with «حفظ الصلاحيات» (PRD 03 D3-38, D3-55, D3-58). The super admin
 * and «عميل» roles are shown locked; only roles created later can be renamed
 * or removed, and only when no account has them (D3-40). The server checks
 * every rule again.
 */
export function PermissionsCard({
    role,
    groups,
    deleteError,
    onRename,
    onDelete,
}: Props) {
    const { t } = useTranslation();
    const [ticked, setTicked] = useState<string[]>(role.permissions);
    const [saving, setSaving] = useState(false);
    const used = role.accountsCount > 0;

    const toggle = (permission: string, on: boolean): void => {
        setTicked((current) =>
            on
                ? [...current, permission]
                : current.filter((p) => p !== permission),
        );
    };

    const save = (): void => {
        if (role.fixed || saving) {
            return;
        }

        setSaving(true);
        router.put(
            updatePermissions(role.id).url,
            { permissions: ticked },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <section
            aria-labelledby="role-title"
            className="min-w-0 flex-[999_1_480px] rounded-xl border bg-card text-card-foreground shadow-xs"
            data-test="role-permissions"
        >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
                <div className="flex min-w-0 flex-col gap-0.5">
                    <h2
                        id="role-title"
                        className="text-lg font-semibold wrap-anywhere"
                    >
                        {roleName(t, role)}
                    </h2>
                    <span className="text-sm text-muted-foreground">
                        {roleMeta(t, role)}
                    </span>
                </div>
                {!role.builtIn && (
                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onRename}
                            data-test="rename-role"
                        >
                            <Pencil aria-hidden="true" />
                            {t('roles.screen.rename')}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={onDelete}
                            disabled={used}
                            title={used ? t('roles.screen.used') : undefined}
                            data-test="delete-role"
                        >
                            <Trash2 aria-hidden="true" />
                            {t('roles.screen.delete')}
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-5 p-5">
                <InputError message={deleteError} />

                {role.fixed && (
                    <Alert role="note" data-test="role-fixed">
                        <Lock />
                        <AlertTitle className="line-clamp-none font-normal">
                            {role.name === 'super_admin'
                                ? t('roles.screen.super_fixed')
                                : t('roles.screen.client_fixed')}
                        </AlertTitle>
                    </Alert>
                )}

                {groups.map((group) => (
                    <fieldset
                        key={group.group}
                        className="flex flex-col gap-1"
                        data-test={`group-${group.group}`}
                    >
                        <legend className="pb-1.5 text-xs font-semibold text-muted-foreground">
                            {t(`roles.groups.${group.group}`)}
                        </legend>
                        {group.permissions.map((permission) => {
                            const on = ticked.includes(permission);
                            const id = `permission-${permission}`;

                            return (
                                <label
                                    key={permission}
                                    htmlFor={id}
                                    className={cn(
                                        'flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2',
                                        on && 'bg-muted',
                                        role.fixed && 'cursor-default',
                                    )}
                                >
                                    <Checkbox
                                        id={id}
                                        checked={on}
                                        disabled={role.fixed}
                                        onCheckedChange={(checked) =>
                                            toggle(permission, checked === true)
                                        }
                                    />
                                    <span className="grow text-sm">
                                        {t(`roles.permissions.${permission}`)}
                                    </span>
                                </label>
                            );
                        })}
                    </fieldset>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                    <span className="text-xs text-muted-foreground">
                        {t('roles.screen.save_hint')}
                    </span>
                    <Button
                        onClick={save}
                        disabled={role.fixed || saving}
                        data-test="save-permissions"
                    >
                        <Check aria-hidden="true" />
                        {t('roles.screen.save')}
                    </Button>
                </div>
            </div>
        </section>
    );
}
