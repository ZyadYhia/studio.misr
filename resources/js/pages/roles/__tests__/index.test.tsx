import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import Roles from '@/pages/roles/index';

type Role = App.DataTransferObjects.Output.RoleData;
type Group = App.DataTransferObjects.Output.PermissionGroupData;

const router = vi.hoisted(() => ({ put: vi.fn(), delete: vi.fn() }));
const useLiveReload = vi.hoisted(() => vi.fn());
const pageProps = vi.hoisted(() => ({ errors: {} as Record<string, string> }));

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router,
    usePage: () => ({ url: '/roles', props: pageProps }),
    useForm: () => ({
        data: { name: '' },
        setData: vi.fn(),
        submit: vi.fn(),
        errors: {},
        processing: false,
        clearErrors: vi.fn(),
    }),
}));

function role(overrides: Partial<Role> = {}): Role {
    return {
        id: 3,
        name: 'staff',
        builtIn: true,
        fixed: false,
        accountsCount: 2,
        permissions: ['entries.create', 'entries.search'],
        ...overrides,
    };
}

const groups: Group[] = [
    {
        group: 'daily_work',
        permissions: ['entries.create', 'entries.search', 'entries.see_mobile'],
    },
    { group: 'management', permissions: ['settings.manage'] },
    { group: 'own_account', permissions: ['own_account.profile'] },
];

const roles: Role[] = [
    role({
        id: 1,
        name: 'super_admin',
        fixed: true,
        accountsCount: 1,
        permissions: [],
    }),
    role({
        id: 2,
        name: 'studio_owner',
        accountsCount: 1,
        permissions: ['settings.manage'],
    }),
    role(),
    role({
        id: 4,
        name: 'client',
        fixed: true,
        accountsCount: 1,
        permissions: ['entries.create'],
    }),
    role({
        id: 5,
        name: 'مصوّر',
        builtIn: false,
        accountsCount: 0,
        permissions: ['entries.search'],
    }),
];

function renderRoles(list: Role[] = roles) {
    return render(<Roles roles={list} permissionGroups={groups} />);
}

function checkbox(label: string): HTMLElement {
    return screen.getByRole('checkbox', { name: label });
}

describe('Roles', () => {
    beforeEach(() => {
        showLanguage('ar');
        router.put.mockClear();
        router.delete.mockClear();
        useLiveReload.mockClear();
        pageProps.errors = {};
    });

    it('opens on the staff role, with its ticks in the three groups', () => {
        renderRoles();

        expect(document.documentElement).toHaveAttribute('dir', 'rtl');
        expect(screen.getByRole('heading', { name: 'موظف' })).toBeVisible();
        expect(
            within(screen.getByTestId('role-permissions')).getByText(
                'أساسي · 2 حسابات',
            ),
        ).toBeVisible();
        expect(screen.getByTestId('group-daily_work')).toHaveTextContent(
            'العمل اليومي',
        );
        expect(checkbox('إدخال بيانات العملاء')).toBeChecked();
        expect(checkbox('البحث والنسخ')).toBeChecked();
        expect(checkbox('رؤية موبايل العميل')).not.toBeChecked();
        expect(screen.queryByTestId('rename-role')).toBeNull();
        expect(screen.queryByTestId('delete-role')).toBeNull();
    });

    it('saves exactly the ticked permissions with «حفظ الصلاحيات»', () => {
        renderRoles();

        fireEvent.click(checkbox('رؤية موبايل العميل'));
        fireEvent.click(checkbox('إدخال بيانات العملاء'));
        expect(router.put).not.toHaveBeenCalled();

        fireEvent.click(screen.getByTestId('save-permissions'));

        expect(router.put).toHaveBeenCalledWith(
            '/roles/3/permissions',
            { permissions: ['entries.search', 'entries.see_mobile'] },
            expect.anything(),
        );
    });

    it('shows the super admin and «عميل» roles locked, with nothing to save', () => {
        renderRoles();

        fireEvent.click(screen.getByTestId('role-super_admin'));

        expect(screen.getByTestId('role-fixed')).toHaveTextContent(
            'مدير النظام عنده كل الصلاحيات دايمًا، ودوره مبيتعدلش.',
        );
        expect(checkbox('إدخال بيانات العملاء')).toBeDisabled();
        expect(screen.getByTestId('save-permissions')).toBeDisabled();

        fireEvent.click(screen.getByTestId('role-client'));

        expect(screen.getByTestId('role-fixed')).toHaveTextContent(
            'دور «عميل» ثابت على شاشة إدخال البيانات بس، ومبيتعدلش.',
        );
        expect(checkbox('إدخال بيانات العملاء')).toBeChecked();
        expect(checkbox('إدخال بيانات العملاء')).toBeDisabled();
    });

    it('lets a later role with no accounts be renamed and removed', () => {
        renderRoles();

        fireEvent.click(screen.getByTestId('role-مصوّر'));

        expect(screen.getByRole('heading', { name: 'مصوّر' })).toBeVisible();
        expect(screen.getByTestId('rename-role')).toBeEnabled();
        expect(screen.getByTestId('delete-role')).toBeEnabled();

        fireEvent.click(screen.getByTestId('delete-role'));

        const dialog = screen.getByRole('alertdialog');
        expect(dialog).toHaveTextContent('حذف دور «مصوّر»؟');
        fireEvent.click(within(dialog).getByRole('button', { name: 'حذف' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/roles/5',
            expect.anything(),
        );
    });

    it('does not offer removing a later role an account has', () => {
        renderRoles(
            roles.map((r) => (r.id === 5 ? { ...r, accountsCount: 1 } : r)),
        );

        fireEvent.click(screen.getByTestId('role-مصوّر'));

        expect(screen.getByTestId('delete-role')).toBeDisabled();
        expect(screen.getByTestId('delete-role')).toHaveAttribute(
            'title',
            'مينفعش تحذف دور عليه حسابات',
        );
    });

    it('listens for role and account changes', () => {
        renderRoles();

        expect(useLiveReload).toHaveBeenCalledWith(
            'roles',
            ['.roles.changed'],
            ['roles'],
        );
        expect(useLiveReload).toHaveBeenCalledWith(
            'accounts',
            ['.account.created', '.account.role_changed'],
            ['roles'],
        );
    });

    it('shows English left to right', () => {
        showLanguage('en');
        renderRoles();

        expect(document.documentElement).toHaveAttribute('dir', 'ltr');
        expect(screen.getByRole('heading', { name: 'Staff' })).toBeVisible();
        expect(checkbox('Enter customer data')).toBeChecked();
        expect(screen.getByTestId('save-permissions')).toHaveTextContent(
            'Save permissions',
        );
    });
});
