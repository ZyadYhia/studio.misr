import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import Login from '@/pages/auth/login';

// Inertia's form is replaced by a plain one; submitting is covered by Pest
// and Playwright.
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Form: ({
        children,
    }: {
        children: (state: {
            processing: boolean;
            errors: Record<string, string>;
        }) => ReactNode;
    }) => (
        <form>
            {children({
                processing: false,
                errors: { username: 'بيانات الدخول غير صحيحة' },
            })}
        </form>
    ),
}));

const users = [
    { username: 'mona', name: 'منى' },
    { username: 'tablet', name: 'عميل' },
];

describe('Login', () => {
    beforeEach(() => {
        showLanguage('ar');
    });

    it('offers the list of names first, and one secret field', () => {
        render(<Login users={users} />);

        expect(screen.getByText('الاسم')).toBeInTheDocument();
        expect(screen.getByText('اختر اسمك')).toBeInTheDocument();
        expect(screen.queryByLabelText('اسم المستخدم')).toBeNull();
        expect(
            screen.getByLabelText('الرقم السري أو كلمة المرور'),
        ).toHaveAttribute('type', 'password');
        expect(screen.getByRole('button', { name: 'دخول' })).toBeEnabled();
    });

    it('switches to typing a username and back', () => {
        render(<Login users={users} />);

        fireEvent.click(screen.getByText('كتابة اسم المستخدم'));
        expect(screen.getByLabelText('اسم المستخدم')).toHaveAttribute(
            'name',
            'username',
        );

        fireEvent.click(screen.getByText('الاختيار من القائمة'));
        expect(screen.queryByLabelText('اسم المستخدم')).toBeNull();
    });

    it('only asks for a username when nobody is listed', () => {
        render(<Login users={[]} />);

        expect(screen.getByLabelText('اسم المستخدم')).toBeInTheDocument();
        expect(screen.queryByText('كتابة اسم المستخدم')).toBeNull();
    });

    it('shows the login error under the name', () => {
        render(<Login users={users} />);

        expect(screen.getByText('بيانات الدخول غير صحيحة')).toBeInTheDocument();
    });
});
