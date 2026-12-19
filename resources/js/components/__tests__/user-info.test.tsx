import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { UserInfo } from '@/components/user-info';
import { showLanguage } from '@/lib/i18n';
import type { User } from '@/types';

const user = { name: 'كريم عادل', username: 'karim' } as User;

describe('UserInfo', () => {
    beforeEach(() => {
        showLanguage('ar');
    });

    it('shows one letter on the soft brand fill', () => {
        render(<UserInfo user={user} />);

        const avatar = screen.getByTestId('user-avatar');

        expect(avatar).toHaveTextContent(/^ك$/u);
        expect(avatar).toHaveClass('bg-brand-50', 'text-primary');
    });

    it('takes the first letter of a one-word Latin name, in capitals', () => {
        render(<UserInfo user={{ ...user, name: 'zyad' }} />);

        expect(screen.getByTestId('user-avatar')).toHaveTextContent(/^Z$/u);
    });

    it.each([
        ['ar', 'super_admin', 'مدير النظام'],
        ['ar', 'studio_owner', 'صاحب الاستوديو'],
        ['ar', 'staff', 'موظف'],
        ['en', 'staff', 'Staff'],
        ['en', 'client', 'Client (عميل)'],
    ] as const)(
        'shows a built-in role under the name (%s, %s)',
        (language, key, label) => {
            showLanguage(language);
            render(<UserInfo user={user} role={key} />);

            expect(screen.getByTestId('user-role')).toHaveTextContent(label);
        },
    );

    it('shows a role made later by its saved name', () => {
        render(<UserInfo user={user} role="الاستقبال" />);

        expect(screen.getByTestId('user-role')).toHaveTextContent('الاستقبال');
    });

    it('shows no role when the account has none, or when none is given', () => {
        const { rerender } = render(<UserInfo user={user} role={null} />);

        expect(screen.queryByTestId('user-role')).toBeNull();

        rerender(<UserInfo user={user} showUsername />);

        expect(screen.queryByTestId('user-role')).toBeNull();
        expect(screen.getByText('karim')).toBeInTheDocument();
    });
});
