import { Head, router, useForm } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    Ban,
    Check,
    KeyRound,
    Lock,
    ShieldCheck,
    TriangleAlert,
    Undo2,
    UserPlus,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { useLiveReload } from '@/hooks/use-live-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { roleLabel } from '@/lib/roles';
import { cn } from '@/lib/utils';
import { disable, enable, store } from '@/routes/accounts';
import { reset as resetLogin } from '@/routes/accounts/login';
import { update as updateRole } from '@/routes/accounts/role';

type Account = App.DataTransferObjects.Output.AccountData;
type LoginMethod = App.Enums.LoginMethod;

type Props = {
    accounts: Account[];
    abilities: App.DataTransferObjects.Output.AccountAbilitiesData;
    /** The roles created later, for the super admin's role choices (D3-39). */
    laterRoles: string[];
};

// Every change to an account reloads the list on every open accounts screen
// (TDR-018 "Accounts events").
const LIVE_EVENTS = [
    '.account.created',
    '.account.disabled',
    '.account.enabled',
    '.account.login_reset',
    '.account.role_changed',
    // A user changed their own account (T-024).
    '.account.profile_updated',
    '.account.login_changed',
];

/**
 * The accounts screen (PRD 03 D3-11, D3-13 – D3-15, D3-26, D3-28, D3-31 –
 * D3-35, D3-39, D3-47 – D3-49, D3-56; design: Accounts artboard, T-008,
 * T-017). Accounts are
 * never deleted, only disabled. The page shows only what the user may do;
 * the server checks every action again.
 */
export default function Accounts({ accounts, abilities, laterRoles }: Props) {
    const { t } = useTranslation();
    const title = t('accounts.title');
    const [creating, setCreating] = useState(false);
    const [resetting, setResetting] = useState<Account | null>(null);
    const [disabling, setDisabling] = useState<Account | null>(null);
    const [changingRole, setChangingRole] = useState<Account | null>(null);

    usePageTitleBreadcrumb(title);
    useLiveReload('accounts', LIVE_EVENTS, ['accounts']);

    // Super admin accounts are never changed here (D3-49); owner accounts by
    // the super admin only (D3-28, D3-31); the rest like staff (D3-47).
    const mayManage = (account: Account): boolean => {
        if (account.role === 'super_admin') {
            return false;
        }

        return account.role === 'studio_owner'
            ? abilities.manageOwnerAccounts
            : abilities.manageOtherAccounts;
    };

    // The super admin changes every role but the super admin's and «عميل»'s
    // (D3-39, D3-56, as the Accounts design shows).
    const mayChangeRole = (account: Account): boolean =>
        abilities.changeRoles &&
        account.role !== 'super_admin' &&
        account.role !== 'client';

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
                            {t('accounts.subtitle')}
                        </p>
                    </div>
                    {abilities.creatableRoles.length > 0 && (
                        <Button
                            onClick={() => setCreating(true)}
                            data-test="create-account"
                        >
                            <UserPlus aria-hidden="true" />
                            {t('accounts.create.button')}
                        </Button>
                    )}
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm max-md:block">
                        <thead className="text-start text-xs text-muted-foreground max-md:hidden">
                            <tr>
                                <Th>{t('accounts.columns.name')}</Th>
                                <Th>{t('accounts.columns.username')}</Th>
                                <Th>{t('accounts.columns.role')}</Th>
                                <Th>{t('accounts.columns.method')}</Th>
                                <Th>{t('accounts.columns.status')}</Th>
                                <th className="px-4 py-2.5">
                                    <span className="sr-only">
                                        {t('accounts.columns.actions')}
                                    </span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="max-md:block">
                            {accounts.map((account) => (
                                <AccountRow
                                    key={account.id}
                                    account={account}
                                    manage={mayManage(account)}
                                    changeRole={mayChangeRole(account)}
                                    onChangeRole={() =>
                                        setChangingRole(account)
                                    }
                                    onReset={() => setResetting(account)}
                                    onDisable={() => setDisabling(account)}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>

                <p className="text-sm text-muted-foreground">
                    {t('accounts.note')}
                </p>
            </div>

            {abilities.changeRoles && <RolesLiveReload />}

            <CreateAccountDialog
                open={creating}
                roles={[...abilities.creatableRoles, ...laterRoles]}
                onClose={() => setCreating(false)}
            />
            <ChangeRoleDialog
                key={changingRole?.id ?? 'closed'}
                account={changingRole}
                roles={['staff', 'studio_owner', ...laterRoles]}
                onClose={() => setChangingRole(null)}
            />
            <ResetLoginDialog
                account={resetting}
                onClose={() => setResetting(null)}
            />
            <DisableDialog
                account={disabling}
                onClose={() => setDisabling(null)}
            />
        </>
    );
}

/**
 * A role renamed, added or removed on the roles screen reloads the role
 * choices and the rows (TDR-018 "Roles events"). Only mounted for the super
 * admin: the `roles` channel is closed to the studio owner.
 */
function RolesLiveReload() {
    useLiveReload('roles', ROLES_LIVE_EVENTS, ['accounts', 'laterRoles']);

    return null;
}

const ROLES_LIVE_EVENTS = ['.roles.changed'];

/** The role choice grows with a long role name instead of cutting it (DS-34). */
const ROLE_TRIGGER =
    'w-full min-h-control text-start wrap-anywhere whitespace-normal data-[size=default]:h-auto *:data-[slot=select-value]:line-clamp-none';
const ROLE_OPTIONS = 'max-w-(--radix-select-trigger-width) wrap-anywhere';

function Th({ children }: { children: string }) {
    return <th className="px-4 py-2.5 text-start font-medium">{children}</th>;
}

function AccountRow({
    account,
    manage,
    changeRole,
    onChangeRole,
    onReset,
    onDisable,
}: {
    account: Account;
    manage: boolean;
    changeRole: boolean;
    onChangeRole: () => void;
    onReset: () => void;
    onDisable: () => void;
}) {
    const { t } = useTranslation();
    const getInitials = useInitials();
    const isOwner = account.role === 'studio_owner';
    const MethodIcon: LucideIcon =
        account.loginMethod === 'password' ? KeyRound : Lock;

    return (
        <tr
            className={cn(
                'border-t max-md:grid max-md:grid-cols-[1fr_auto] max-md:items-center max-md:gap-x-3 max-md:gap-y-2 max-md:p-4 max-md:first:border-t-0',
                !account.isActive && 'opacity-70',
            )}
            data-test={`account-${account.username}`}
        >
            <td className="px-4 py-2.5 max-md:p-0">
                <div className="flex items-center gap-2.5">
                    <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-50 font-semibold text-primary dark:bg-brand-950"
                        aria-hidden="true"
                    >
                        {getInitials(account.name)}
                    </span>
                    <span className="font-semibold">{account.name}</span>
                </div>
            </td>
            <td className="px-4 py-2.5 max-md:col-start-1 max-md:p-0">
                <span className="font-mono text-sm" dir="ltr">
                    {account.username}
                </span>
            </td>
            <td className="px-4 py-2.5 max-md:col-start-2 max-md:row-start-1 max-md:justify-self-end max-md:p-0">
                <div className="md:min-w-28">
                    <Badge
                        variant="outline"
                        className="shrink text-start wrap-anywhere whitespace-normal"
                    >
                        {roleLabel(t, account.role)}
                    </Badge>
                </div>
            </td>
            <td className="px-4 py-2.5 max-md:hidden">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MethodIcon className="size-4" aria-hidden="true" />
                    {t(`accounts.methods.${account.loginMethod}`)}
                </span>
            </td>
            <td className="px-4 py-2.5 max-md:col-start-2 max-md:row-start-2 max-md:justify-self-end max-md:p-0">
                <StatusBadge account={account} />
            </td>
            <td className="px-4 py-2.5 max-md:col-span-2 max-md:p-0">
                <div className="flex flex-wrap items-center justify-end gap-1 max-md:justify-start md:flex-nowrap">
                    {changeRole && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onChangeRole}
                            data-test="change-role"
                        >
                            <ShieldCheck aria-hidden="true" />
                            {t('accounts.role.button')}
                        </Button>
                    )}
                    {manage && account.isActive && (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onReset}
                                data-test="reset-login"
                            >
                                <KeyRound aria-hidden="true" />
                                {isOwner
                                    ? t('accounts.reset.login_button')
                                    : t('accounts.reset.pin_button')}
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={onDisable}
                                data-test="disable-account"
                            >
                                <Ban aria-hidden="true" />
                                {t('accounts.disable.button')}
                            </Button>
                        </>
                    )}
                    {manage && !account.isActive && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                router.patch(
                                    enable(account.id).url,
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                            data-test="enable-account"
                        >
                            <Undo2 aria-hidden="true" />
                            {t('accounts.enable')}
                        </Button>
                    )}
                    {!manage && isOwner && (
                        <span className="text-xs text-muted-foreground">
                            {t('accounts.super_only')}
                        </span>
                    )}
                </div>
            </td>
        </tr>
    );
}

function StatusBadge({ account }: { account: Account }) {
    const { t } = useTranslation();
    const [label, className] = !account.isActive
        ? [
              t('accounts.status.disabled'),
              'border-transparent bg-status-not-printed text-status-not-printed-foreground',
          ]
        : account.isLocked
          ? [
                t('accounts.status.locked'),
                'border-transparent bg-status-locked-account text-status-locked-account-foreground',
            ]
          : [t('accounts.status.active'), ''];

    return (
        <Badge
            variant="outline"
            className={className}
            data-test="account-status"
        >
            <span
                className="size-1.5 rounded-full bg-current"
                aria-hidden="true"
            />
            {label}
        </Badge>
    );
}

/**
 * The login method choice and the PIN or password field, as on the Accounts
 * design's create dialog (PRD 03 D3-18, D3-48).
 */
function SecretFields({
    idPrefix,
    method,
    mayUsePassword,
    secret,
    errors,
    onMethod,
    onSecret,
}: {
    idPrefix: string;
    method: LoginMethod;
    mayUsePassword: boolean;
    secret: string;
    errors: { method?: string; secret?: string };
    onMethod: (method: LoginMethod) => void;
    onSecret: (secret: string) => void;
}) {
    const { t } = useTranslation();
    const pin = method === 'pin';

    return (
        <>
            {mayUsePassword && (
                <div className="grid gap-2">
                    <span className="text-sm font-medium">
                        {t('accounts.secret.method')}
                    </span>
                    <SegmentedControl
                        type="single"
                        full
                        value={method}
                        onValueChange={(value) => {
                            if (value === 'pin' || value === 'password') {
                                onMethod(value);
                            }
                        }}
                        aria-label={t('accounts.secret.method')}
                    >
                        <SegmentedItem value="pin">
                            {t('accounts.methods.pin')}
                        </SegmentedItem>
                        <SegmentedItem value="password">
                            {t('accounts.methods.password')}
                        </SegmentedItem>
                    </SegmentedControl>
                    <InputError message={errors.method} />
                </div>
            )}
            <div className="grid gap-2">
                <Label htmlFor={`${idPrefix}-secret`}>
                    {pin
                        ? t('accounts.secret.pin_label')
                        : t('accounts.secret.password_label')}
                </Label>
                <Input
                    id={`${idPrefix}-secret`}
                    type="password"
                    className="font-mono"
                    dir="ltr"
                    inputMode={pin ? 'numeric' : 'text'}
                    maxLength={pin ? 4 : 255}
                    placeholder={pin ? '••••' : ''}
                    autoComplete="new-password"
                    value={secret}
                    onChange={(event) => onSecret(event.target.value)}
                    aria-invalid={errors.secret !== undefined}
                />
                <span className="text-sm text-muted-foreground">
                    {pin
                        ? t('accounts.secret.pin_hint')
                        : t('accounts.secret.password_hint')}
                </span>
                <InputError message={errors.secret} />
                {!mayUsePassword && <InputError message={errors.method} />}
            </div>
        </>
    );
}

function CreateAccountDialog({
    open,
    roles,
    onClose,
}: {
    open: boolean;
    /** Built-in role keys, then the names of the roles created later. */
    roles: string[];
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const form = useForm<{
        name: string;
        username: string;
        role: string;
        method: LoginMethod;
        secret: string;
    }>({
        name: '',
        username: '',
        role: 'staff',
        method: 'pin',
        secret: '',
    });
    const mayUsePassword = form.data.role === 'studio_owner';

    const close = () => {
        form.reset();
        form.clearErrors();
        onClose();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(store(), { preserveScroll: true, onSuccess: close });
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
            <DialogContent showCloseButton={false}>
                <form
                    className="grid gap-4"
                    onSubmit={submit}
                    data-test="create-account-form"
                >
                    <DialogHeader>
                        <DialogTitle>{t('accounts.create.button')}</DialogTitle>
                        <DialogDescription>
                            {t('accounts.create.subtitle')}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-2">
                        <Label htmlFor="account-name">
                            {t('accounts.columns.name')}
                        </Label>
                        <Input
                            id="account-name"
                            placeholder={t('accounts.create.name_placeholder')}
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            aria-invalid={form.errors.name !== undefined}
                        />
                        <InputError message={form.errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="account-username">
                            {t('accounts.columns.username')}
                        </Label>
                        <Input
                            id="account-username"
                            className="font-mono"
                            dir="ltr"
                            placeholder="hossam"
                            autoCapitalize="none"
                            autoComplete="off"
                            value={form.data.username}
                            onChange={(event) =>
                                form.setData('username', event.target.value)
                            }
                            aria-invalid={form.errors.username !== undefined}
                        />
                        <span className="text-sm text-muted-foreground">
                            {t('accounts.create.username_hint')}
                        </span>
                        <InputError message={form.errors.username} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="account-role">
                            {t('accounts.columns.role')}
                        </Label>
                        <Select
                            value={form.data.role}
                            onValueChange={(value) => {
                                const role = roles.find((r) => r === value);

                                if (role !== undefined) {
                                    form.setData((data) => ({
                                        ...data,
                                        role,
                                        method:
                                            role === 'studio_owner'
                                                ? data.method
                                                : 'pin',
                                    }));
                                }
                            }}
                        >
                            <SelectTrigger
                                id="account-role"
                                className={ROLE_TRIGGER}
                                data-test="account-role"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={ROLE_OPTIONS}>
                                {roles.map((role) => (
                                    <SelectItem key={role} value={role}>
                                        {roleLabel(t, role)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.role} />
                    </div>

                    <SecretFields
                        idPrefix="account"
                        method={form.data.method}
                        mayUsePassword={mayUsePassword}
                        secret={form.data.secret}
                        errors={form.errors}
                        onMethod={(method) => form.setData('method', method)}
                        onSecret={(secret) => form.setData('secret', secret)}
                    />

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={close}>
                            {t('accounts.cancel')}
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            <Check aria-hidden="true" />
                            {t('accounts.create.submit')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Changing an account's role: super admin only (PRD 03 D3-39, D3-56; the
 * Accounts design's «الدور» dialog). A password account can't get a PIN-only
 * role; the server refuses it with the message shown under the choice.
 */
function ChangeRoleDialog({
    account,
    roles,
    onClose,
}: {
    account: Account | null;
    /** Staff, studio owner, then the roles created later. */
    roles: string[];
    onClose: () => void;
}) {
    const { t } = useTranslation();
    // Mounted again for each account (its `key`), so it starts from the
    // account's own role.
    const form = useForm<{ role: string }>({ role: account?.role ?? '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (account === null) {
            return;
        }

        form.submit(updateRole(account.id), {
            preserveScroll: true,
            errorBag: 'role',
            onSuccess: onClose,
        });
    };

    return (
        <Dialog
            open={account !== null}
            onOpenChange={(isOpen) => !isOpen && onClose()}
        >
            <DialogContent showCloseButton={false}>
                <form
                    className="grid gap-4"
                    onSubmit={submit}
                    data-test="change-role-form"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {t('accounts.role.title', {
                                name: account?.name ?? '',
                            })}
                        </DialogTitle>
                        <DialogDescription>
                            {t('accounts.role.subtitle')}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-2">
                        <Label htmlFor="account-new-role">
                            {t('accounts.columns.role')}
                        </Label>
                        <Select
                            value={form.data.role}
                            onValueChange={(value) =>
                                form.setData('role', value)
                            }
                        >
                            <SelectTrigger
                                id="account-new-role"
                                className={ROLE_TRIGGER}
                                data-test="new-role"
                                aria-invalid={form.errors.role !== undefined}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={ROLE_OPTIONS}>
                                {roles.map((role) => (
                                    <SelectItem key={role} value={role}>
                                        {roleLabel(t, role)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.role} />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            {t('accounts.cancel')}
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {t('accounts.save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ResetLoginDialog({
    account,
    onClose,
}: {
    account: Account | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const form = useForm<{ method: LoginMethod; secret: string }>({
        method: 'pin',
        secret: '',
    });
    const isOwner = account?.role === 'studio_owner';
    const name = account?.name ?? '';

    const close = () => {
        form.reset();
        form.clearErrors();
        onClose();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (account !== null) {
            form.submit(resetLogin(account.id), {
                preserveScroll: true,
                onSuccess: close,
            });
        }
    };

    return (
        <Dialog
            open={account !== null}
            onOpenChange={(isOpen) => !isOpen && close()}
        >
            <DialogContent showCloseButton={false}>
                <form
                    className="grid gap-4"
                    onSubmit={submit}
                    data-test="reset-login-form"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {isOwner
                                ? t('accounts.reset.login_title', { name })
                                : t('accounts.reset.pin_title', { name })}
                        </DialogTitle>
                        <DialogDescription>
                            {t('accounts.reset.subtitle')}
                        </DialogDescription>
                    </DialogHeader>

                    <SecretFields
                        idPrefix="reset"
                        method={form.data.method}
                        mayUsePassword={isOwner}
                        secret={form.data.secret}
                        errors={form.errors}
                        onMethod={(method) => form.setData('method', method)}
                        onSecret={(secret) => form.setData('secret', secret)}
                    />

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={close}>
                            {t('accounts.cancel')}
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {t('accounts.save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function DisableDialog({
    account,
    onClose,
}: {
    account: Account | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [processing, setProcessing] = useState(false);

    const confirm = () => {
        if (account === null) {
            return;
        }

        router.patch(
            disable(account.id).url,
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: onClose,
            },
        );
    };

    return (
        <Dialog
            open={account !== null}
            onOpenChange={(isOpen) => !isOpen && onClose()}
        >
            <DialogContent
                role="alertdialog"
                showCloseButton={false}
                data-test="disable-dialog"
            >
                <div className="flex items-start gap-3">
                    <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-status-failed-backup text-status-failed-backup-foreground"
                        aria-hidden="true"
                    >
                        <TriangleAlert className="size-5" />
                    </span>
                    <DialogHeader className="gap-1.5 text-start">
                        <DialogTitle>
                            {t('accounts.disable.title', {
                                name: account?.name ?? '',
                            })}
                        </DialogTitle>
                        <DialogDescription>
                            {t('accounts.disable.subtitle')}
                        </DialogDescription>
                    </DialogHeader>
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('accounts.cancel')}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={processing}
                        onClick={confirm}
                        data-test="confirm-disable"
                    >
                        <Ban aria-hidden="true" />
                        {t('accounts.disable.button')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
