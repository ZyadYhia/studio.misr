import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AuthLayout from '@/layouts/auth-layout';
import { showLanguage } from '@/lib/i18n';
import Login from '@/pages/auth/login';

// Inertia's form is replaced by a plain one; submitting is covered by Pest
// and Playwright. Each test sets the errors the server sent back.
const formErrors = vi.hoisted(() => ({ value: {} as Record<string, string> }));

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
        <form>{children({ processing: false, errors: formErrors.value })}</form>
    ),
}));

const users = [
    { username: 'mona', name: 'منى' },
    { username: 'tablet', name: 'عميل' },
];

function renderLogin(list = users) {
    return render(
        <AuthLayout
            title={Login.layout.title}
            description={Login.layout.description}
        >
            <Login users={list} />
        </AuthLayout>,
    );
}

describe('Login', () => {
    beforeEach(() => {
        showLanguage('ar');
        formErrors.value = {};
    });

    it('offers the list of names first, and one secret field', () => {
        renderLogin();

        expect(screen.getByText('الاسم')).toBeInTheDocument();
        expect(screen.getByText('اختر اسمك')).toBeInTheDocument();
        expect(screen.queryByLabelText('اسم المستخدم')).toBeNull();
        expect(
            screen.getByLabelText('الرقم السري أو كلمة المرور'),
        ).toHaveAttribute('type', 'password');
        expect(screen.getByRole('button', { name: 'دخول' })).toBeEnabled();
    });

    it('switches to typing a username and back', () => {
        renderLogin();

        fireEvent.click(screen.getByText('كتابة اسم المستخدم'));
        expect(screen.getByLabelText('اسم المستخدم')).toHaveAttribute(
            'name',
            'username',
        );

        fireEvent.click(screen.getByText('الاختيار من القائمة'));
        expect(screen.queryByLabelText('اسم المستخدم')).toBeNull();
    });

    it('only asks for a username when nobody is listed', () => {
        renderLogin([]);

        expect(screen.getByLabelText('اسم المستخدم')).toBeInTheDocument();
        expect(screen.queryByText('كتابة اسم المستخدم')).toBeNull();
    });

    it('sits in a card with a brand bar on the muted background (DS-28)', () => {
        renderLogin();

        const card = screen.getByTestId('auth-card');

        expect(card).toHaveClass('max-w-[420px]');
        expect(card.parentElement).toHaveClass('bg-muted');
        expect(card.firstElementChild).toHaveClass('h-1', 'bg-brand');
        expect(
            within(card).getByRole('heading', { name: 'تسجيل الدخول' }),
        ).toBeInTheDocument();
    });

    it.each(['ar', 'en'] as const)(
        'shows wrong details as a destructive Alert above the form (%s)',
        (language) => {
            showLanguage(language);
            formErrors.value = {
                failed:
                    language === 'ar'
                        ? 'بيانات الدخول غير صحيحة'
                        : 'The login details are not correct',
            };
            renderLogin();

            const alert = screen.getByTestId('login-failed');

            expect(alert).toHaveAttribute('role', 'alert');
            expect(alert).toHaveTextContent(formErrors.value.failed);
            expect(alert).toHaveClass('text-destructive');
            expect(
                alert.querySelector('svg.lucide-triangle-alert'),
            ).not.toBeNull();
            // Above the fields, and not repeated under the name.
            expect(
                alert.compareDocumentPosition(
                    screen.getByText(language === 'ar' ? 'الاسم' : 'Name'),
                ) & Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy();
            expect(screen.getAllByText(formErrors.value.failed)).toHaveLength(
                1,
            );
        },
    );

    it.each(['ar', 'en'] as const)(
        'shows the lock as the locked-account Alert (%s)',
        (language) => {
            showLanguage(language);
            formErrors.value = { locked: 'locked message' };
            renderLogin();

            const alert = screen.getByTestId('login-locked');

            expect(alert).toHaveTextContent('locked message');
            expect(alert).toHaveClass(
                'bg-status-locked-account',
                'text-status-locked-account-foreground',
            );
            expect(alert.querySelector('svg.lucide-lock')).not.toBeNull();
            expect(screen.queryByTestId('login-failed')).toBeNull();
        },
    );

    it('keeps any other message under its field', () => {
        formErrors.value = { username: 'The username field is required.' };
        renderLogin();

        expect(screen.queryByTestId('login-failed')).toBeNull();
        expect(
            screen.getByText('The username field is required.'),
        ).toBeInTheDocument();
    });
});
