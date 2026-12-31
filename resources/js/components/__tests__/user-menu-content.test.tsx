import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
    DropdownMenu,
    DropdownMenuContent,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { showLanguage } from '@/lib/i18n';
import type { User } from '@/types';

const page = vi.hoisted(() => ({ account: true }));

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        ...props
    }: {
        href: string | { url: string };
        children: ReactNode;
    }) => (
        <a href={typeof href === 'string' ? href : href.url} {...props}>
            {children}
        </a>
    ),
    router: { flushAll: vi.fn(), patch: vi.fn() },
    usePage: () => ({
        url: '/search',
        props: {
            navigation: {
                screens: [],
                home: null,
                tablet: false,
                account: page.account,
            },
            locale: 'ar',
            theme: null,
        },
    }),
}));

const user = { id: 1, name: 'كريم عادل', username: 'karim' } as User;

function renderMenu(): void {
    render(
        <DropdownMenu open>
            <DropdownMenuContent>
                <UserMenuContent user={user} />
            </DropdownMenuContent>
        </DropdownMenu>,
    );
}

describe('the user menu', () => {
    beforeEach(() => {
        showLanguage('ar');
        page.account = true;
    });

    it('names the light/dark switch as the designs do (DS-21)', () => {
        renderMenu();
        expect(screen.getByText('المظهر')).toBeInTheDocument();
    });

    it('calls it "Theme" in English (DS-21)', () => {
        showLanguage('en');
        renderMenu();
        expect(screen.getByText('Theme')).toBeInTheDocument();
    });

    it('links to "My account settings" before "Log out" (design, D3-60)', () => {
        renderMenu();

        const link = screen.getByTestId('my-account-link');
        expect(link).toHaveTextContent('إعدادات حسابي');
        expect(link).toHaveAttribute('href', '/account');

        const items = screen.getAllByRole('menuitem');
        expect(items.indexOf(link)).toBeLessThan(
            items.indexOf(screen.getByTestId('logout-button')),
        );
    });

    it('hides the link without an own-account permission', () => {
        page.account = false;
        renderMenu();

        expect(screen.queryByTestId('my-account-link')).toBeNull();
        expect(screen.getByTestId('logout-button')).toBeInTheDocument();
    });
});
