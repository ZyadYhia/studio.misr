import { Head, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useLiveReload } from '@/hooks/use-live-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { destroy } from '@/routes/roles';
import { DeleteRoleDialog } from './delete-role-dialog';
import { roleName } from './labels';
import { PermissionsCard } from './permissions-card';
import { RoleList } from './role-list';
import { RoleNameDialog } from './role-name-dialog';
import type { PermissionGroup, Role } from './types';

type Props = {
    roles: Role[];
    permissionGroups: PermissionGroup[];
};

type NameDialog = { open: boolean; role: Role | null; key: number };

// A role changed on another screen reloads the list; a new account or a role
// change moves the accounts counts (TDR-018).
const ROLES_EVENTS = ['.roles.changed'];
const ACCOUNTS_EVENTS = ['.account.created', '.account.role_changed'];

/**
 * Roles & permissions (PRD 03 D3-2, D3-9, D3-37 – D3-40, D3-55 – D3-58;
 * Roles design, T-017). Super admin only; the server checks every rule
 * again.
 */
export default function Roles({ roles, permissionGroups }: Props) {
    const { t } = useTranslation();
    const title = t('roles.screen.title');
    const errors = usePage().props.errors as Record<string, string>;
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [nameDialog, setNameDialog] = useState<NameDialog>({
        open: false,
        role: null,
        key: 0,
    });
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteName, setDeleteName] = useState('');
    const [removing, setRemoving] = useState(false);

    usePageTitleBreadcrumb(title);
    useLiveReload('roles', ROLES_EVENTS, ['roles']);
    useLiveReload('accounts', ACCOUNTS_EVENTS, ['roles']);

    // The staff role opens first, as the design shows; a role removed
    // meanwhile falls back to it too.
    const selected =
        roles.find((role) => role.id === selectedId) ??
        roles.find((role) => role.name === 'staff') ??
        roles[0];

    const openName = (role: Role | null): void => {
        setNameDialog((dialog) => ({ open: true, role, key: dialog.key + 1 }));
    };

    const closeName = (): void => {
        setNameDialog((dialog) => ({ ...dialog, open: false }));
    };

    const confirmDelete = (): void => {
        if (selected === undefined || removing) {
            return;
        }

        const done = (): void => {
            setRemoving(false);
            setDeleteOpen(false);
        };

        setRemoving(true);
        router.delete(destroy(selected.id).url, {
            preserveScroll: true,
            onSuccess: () => setSelectedId(null),
            onCancel: done,
            onFinish: done,
        });
    };

    return (
        <>
            <Head title={title} />

            <div className="flex flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-xl font-bold md:text-2xl">
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {t('roles.screen.subtitle')}
                        </p>
                    </div>
                    <Button
                        onClick={() => openName(null)}
                        data-test="create-role"
                    >
                        <Plus aria-hidden="true" />
                        {t('roles.screen.create')}
                    </Button>
                </div>

                <div className="flex flex-wrap items-start gap-5">
                    <RoleList
                        roles={roles}
                        selectedId={selected?.id ?? null}
                        onSelect={(role) => setSelectedId(role.id)}
                    />
                    {selected !== undefined && (
                        <PermissionsCard
                            // A new role, or its permissions changed anywhere,
                            // starts the ticks again from what is saved.
                            key={`${selected.id}:${selected.permissions.join(',')}`}
                            role={selected}
                            groups={permissionGroups}
                            deleteError={errors.delete}
                            onRename={() => openName(selected)}
                            onDelete={() => {
                                setDeleteName(roleName(t, selected));
                                setDeleteOpen(true);
                            }}
                        />
                    )}
                </div>
            </div>

            <RoleNameDialog
                key={nameDialog.key}
                open={nameDialog.open}
                role={nameDialog.role}
                onClose={closeName}
                onSaved={(name, saved) => {
                    closeName();

                    // A new role opens at once, so its permissions can be
                    // ticked (D3-58).
                    const created = saved.find((role) => role.name === name);

                    if (nameDialog.role === null && created !== undefined) {
                        setSelectedId(created.id);
                    }
                }}
            />
            <DeleteRoleDialog
                name={deleteName}
                open={deleteOpen}
                removing={removing}
                onClose={() => setDeleteOpen(false)}
                onConfirm={confirmDelete}
            />
        </>
    );
}
