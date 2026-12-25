import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import Accounts from '@/pages/accounts/index';

type Account = App.DataTransferObjects.Output.AccountData;
type Abilities = App.DataTransferObjects.Output.AccountAbilitiesData;

const submit = vi.hoisted(() => vi.fn());
const formErrors = vi.hoisted(() => ({
    current: {} as Record<string, string>,
}));
const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router: { patch: vi.fn(), post: vi.fn() },
    usePage: () => ({ url: '/accounts', props: {} }),
    useForm: <T extends object>(initial: T) => ({
        data: initial,
        setData: vi.fn(),
        submit,
        errors: formErrors.current,
        processing: false,
        reset: vi.fn(),
        clearErrors: vi.fn(),
    }),
}));

function account(overrides: Partial<Account> = {}): Account {
    return {
        id: 7,
        name: 'كريم عادل',
        username: 'karim',
        role: 'staff',
        loginMethod: 'pin',
        isActive: true,
        isLocked: false,
        ...overrides,
    };
}

const accounts: Account[] = [
    account(),
    account({
        id: 8,
        name: 'محمود سامي',
        username: 'mahmoud',
        role: 'studio_owner',
        loginMethod: 'password',
    }),
    account({ id: 9, name: 'زياد', username: 'admin', role: 'super_admin' }),
    account({ id: 10, name: 'التابلت', username: 'tablet', role: 'client' }),
    account({ id: 11, name: 'عمرو صلاح', username: 'amr', role: 'مصوّر' }),
];

const superAdmin: Abilities = {
    creatableRoles: ['staff', 'studio_owner', 'client'],
    manageOwnerAccounts: true,
    manageOtherAccounts: true,
    changeRoles: true,
};

const owner: Abilities = {
    creatableRoles: ['staff', 'client'],
    manageOwnerAccounts: false,
    manageOtherAccounts: true,
    changeRoles: false,
};

function row(username: string): HTMLElement {
    return screen.getByTestId(`account-${username}`);
}

describe('Accounts — the role choice (T-017)', () => {
    beforeEach(() => {
        showLanguage('ar');
        submit.mockClear();
        useLiveReload.mockClear();
        formErrors.current = {};
    });

    it('offers «الدور» to the super admin for staff, owner and later-role accounts only', () => {
        render(
            <Accounts
                accounts={accounts}
                abilities={superAdmin}
                laterRoles={['مصوّر']}
            />,
        );

        for (const username of ['karim', 'mahmoud', 'amr']) {
            expect(
                within(row(username)).getByTestId('change-role'),
            ).toHaveTextContent('الدور');
        }

        for (const username of ['admin', 'tablet']) {
            expect(
                within(row(username)).queryByTestId('change-role'),
            ).toBeNull();
        }

        expect(within(row('amr')).getByText('مصوّر')).toBeVisible();
        expect(useLiveReload).toHaveBeenCalledWith(
            'roles',
            ['.roles.changed'],
            ['accounts', 'laterRoles'],
        );
    });

    it('never offers it to the studio owner', () => {
        render(
            <Accounts accounts={accounts} abilities={owner} laterRoles={[]} />,
        );

        expect(screen.queryByTestId('change-role')).toBeNull();
        expect(useLiveReload).not.toHaveBeenCalledWith(
            'roles',
            expect.anything(),
            expect.anything(),
        );
    });

    it("opens on the account's role and saves the chosen one", () => {
        render(
            <Accounts
                accounts={accounts}
                abilities={superAdmin}
                laterRoles={['مصوّر']}
            />,
        );

        fireEvent.click(within(row('karim')).getByTestId('change-role'));

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveTextContent('تغيير دور كريم عادل');
        expect(dialog).toHaveTextContent(
            'الدور بيحدد الشاشات والصلاحيات. التغيير يظهر عنده عند تحديث الصفحة.',
        );
        expect(within(dialog).getByTestId('new-role')).toHaveTextContent(
            'موظف',
        );
        // Radix keeps a hidden native <select> in the form with every choice.
        const options = Array.from(
            dialog.querySelectorAll('select option'),
            (option) => option.getAttribute('value'),
        ).filter((value) => value !== '');
        expect(options).toEqual(['staff', 'studio_owner', 'مصوّر']);

        fireEvent.click(within(dialog).getByRole('button', { name: 'حفظ' }));

        expect(submit).toHaveBeenCalledWith(
            expect.objectContaining({ url: '/accounts/7/role', method: 'put' }),
            expect.objectContaining({ errorBag: 'role' }),
        );
    });

    it("shows the server's refusal under the role choice", () => {
        formErrors.current = {
            role: 'الحساب ده بيدخل بكلمة مرور. اعمل له رقم سري الأول.',
        };
        render(
            <Accounts
                accounts={accounts}
                abilities={superAdmin}
                laterRoles={['مصوّر']}
            />,
        );

        fireEvent.click(within(row('mahmoud')).getByTestId('change-role'));

        expect(screen.getByRole('dialog')).toHaveTextContent(
            'الحساب ده بيدخل بكلمة مرور. اعمل له رقم سري الأول.',
        );
    });
});

describe('Accounts — live updates', () => {
    beforeEach(() => {
        showLanguage('ar');
        useLiveReload.mockClear();
    });

    it('reloads the list when a user changes their own account (T-024)', () => {
        render(
            <Accounts accounts={accounts} abilities={owner} laterRoles={[]} />,
        );

        expect(useLiveReload).toHaveBeenCalledWith(
            'accounts',
            expect.arrayContaining([
                '.account.profile_updated',
                '.account.login_changed',
            ]),
            ['accounts'],
        );
    });
});
