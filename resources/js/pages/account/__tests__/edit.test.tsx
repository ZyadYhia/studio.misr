import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import OwnAccount from '@/pages/account/edit';

type Account = App.DataTransferObjects.Output.OwnAccountData;
type Abilities = App.DataTransferObjects.Output.OwnAccountAbilitiesData;
type Options = {
    errorBag?: string;
    onSuccess?: (page?: { props: { account: Account } }) => void;
};

const inertia = vi.hoisted(() => ({
    formErrors: {} as Record<string, string>,
    patch: vi.fn(),
    put: vi.fn(),
}));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    usePage: () => ({ url: '/account', props: { errors: {} } }),
    useForm: <T extends Record<string, string>>(initial: T) => {
        const [data, setDataState] = useState(initial);

        return {
            data,
            setData: (key: keyof T | T, value?: string) =>
                setDataState((current) =>
                    typeof key === 'object'
                        ? key
                        : { ...current, [key]: value },
                ),
            errors: inertia.formErrors,
            processing: false,
            clearErrors: vi.fn(),
            setDefaults: vi.fn(),
            patch: (url: string, options: Options) =>
                inertia.patch(url, data, options),
            put: (url: string, options: Options) =>
                inertia.put(url, data, options),
            reset: (...keys: (keyof T)[]) =>
                setDataState((current) => {
                    const next = { ...current };

                    keys.forEach((key) => (next[key] = initial[key]));

                    return next;
                }),
        };
    },
}));

const owner: Account = {
    name: 'محمود سامي',
    username: 'mahmoud',
    loginMethod: 'password',
    canUsePassword: true,
};
const staff: Account = {
    name: 'كريم عادل',
    username: 'karim',
    loginMethod: 'pin',
    canUsePassword: false,
};
const both: Abilities = { editProfile: true, changeLogin: true };

describe('My account settings', () => {
    beforeEach(() => {
        showLanguage('ar');
        inertia.formErrors = {};
        vi.clearAllMocks();
    });

    it('shows the owner both cards, with the password chosen (design)', () => {
        render(<OwnAccount account={owner} abilities={both} />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'إعدادات حسابي' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('الاسم')).toHaveValue('محمود سامي');
        expect(screen.getByLabelText('اسم المستخدم')).toHaveValue('mahmoud');
        expect(screen.getByTestId('method-password')).toHaveAttribute(
            'data-state',
            'on',
        );
        expect(
            screen.getByLabelText('كلمة المرور الجديدة'),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('تأكيد كلمة المرور')).toHaveAttribute(
            'maxlength',
            '255',
        );
        expect(screen.queryByTestId('staff-note')).toBeNull();
    });

    it('switches to a PIN: new labels, 4 digits, the PIN hint', () => {
        render(<OwnAccount account={owner} abilities={both} />);

        fireEvent.click(screen.getByTestId('method-pin'));

        const pin = screen.getByLabelText('الرقم السري الجديد');
        expect(pin).toHaveAttribute('maxlength', '4');
        expect(pin).toHaveAttribute('inputmode', 'numeric');
        expect(screen.getByLabelText('تأكيد الرقم السري')).toBeInTheDocument();
        expect(
            screen.getByText('4 أرقام بالإنجليزي (0–9).'),
        ).toBeInTheDocument();
    });

    it('shows staff the details card and the note, no login card (D3-30)', () => {
        render(
            <OwnAccount
                account={staff}
                abilities={{ editProfile: true, changeLogin: false }}
            />,
        );

        expect(screen.getByTestId('account-profile')).toBeInTheDocument();
        expect(screen.queryByTestId('account-login')).toBeNull();
        expect(screen.getByTestId('staff-note')).toHaveTextContent(
            'الرقم السري بتاعك بيغيّره صاحب الاستوديو من شاشة الحسابات.',
        );
    });

    it('offers a PIN only to a role that may not use a password (D3-60)', () => {
        render(
            <OwnAccount
                account={staff}
                abilities={{ editProfile: false, changeLogin: true }}
            />,
        );

        expect(screen.queryByTestId('account-profile')).toBeNull();
        expect(screen.getByTestId('method-pin')).toHaveAttribute(
            'data-state',
            'on',
        );
        expect(screen.queryByTestId('method-password')).toBeNull();
    });

    it('saves the details to their own error bag and says "Saved"', () => {
        render(<OwnAccount account={owner} abilities={both} />);

        fireEvent.change(screen.getByLabelText('الاسم'), {
            target: { value: 'محمود' },
        });
        fireEvent.change(screen.getByLabelText('اسم المستخدم'), {
            target: { value: 'Mahmoud.Sami' },
        });
        fireEvent.click(screen.getByTestId('save-profile'));

        expect(inertia.patch).toHaveBeenCalledWith(
            '/account/profile',
            { name: 'محمود', username: 'Mahmoud.Sami' },
            expect.objectContaining({ errorBag: 'profile' }),
        );

        // The server saved the username in lowercase: the field shows that.
        const options = inertia.patch.mock.calls[0][2] as Options;
        act(() =>
            options.onSuccess?.({
                props: {
                    account: {
                        ...owner,
                        name: 'محمود',
                        username: 'mahmoud.sami',
                    },
                },
            }),
        );

        expect(screen.getByLabelText('اسم المستخدم')).toHaveValue(
            'mahmoud.sami',
        );
        expect(screen.getByText('تم الحفظ')).toBeInTheDocument();
    });

    it('saves the login, clears the fields and says to use it next time', () => {
        render(<OwnAccount account={owner} abilities={both} />);

        fireEvent.click(screen.getByTestId('method-pin'));
        fireEvent.change(screen.getByLabelText('الرقم السري الجديد'), {
            target: { value: '2468' },
        });
        fireEvent.change(screen.getByLabelText('تأكيد الرقم السري'), {
            target: { value: '2468' },
        });
        fireEvent.click(screen.getByTestId('save-login'));

        expect(inertia.put).toHaveBeenCalledWith(
            '/account/login',
            { method: 'pin', secret: '2468', secret_confirmation: '2468' },
            expect.objectContaining({ errorBag: 'login' }),
        );

        const options = inertia.put.mock.calls[0][2] as Options;
        act(() => options.onSuccess?.());

        expect(
            screen.getByText('تم الحفظ — استخدمها في الدخول الجاي'),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('الرقم السري الجديد')).toHaveValue('');
    });

    it('shows the server errors under their fields', () => {
        inertia.formErrors = {
            username: 'اسم المستخدم ده موجود قبل كده.',
            secret_confirmation: 'التأكيد مش زي اللي كتبته.',
        };

        render(<OwnAccount account={owner} abilities={both} />);

        expect(
            screen.getAllByText('اسم المستخدم ده موجود قبل كده.').length,
        ).toBeGreaterThan(0);
        expect(
            screen.getAllByText('التأكيد مش زي اللي كتبته.').length,
        ).toBeGreaterThan(0);
    });

    it('reads in English, left to right', () => {
        showLanguage('en');
        render(<OwnAccount account={owner} abilities={both} />);

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'My account settings',
            }),
        ).toBeInTheDocument();
        expect(screen.getByText('Save login method')).toBeInTheDocument();
        expect(document.documentElement.dir).toBe('ltr');
    });
});
