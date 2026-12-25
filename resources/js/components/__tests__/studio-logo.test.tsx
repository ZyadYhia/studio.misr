import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AppLogo from '@/components/app-logo';
import StudioLogo from '@/components/studio-logo';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { showLanguage } from '@/lib/i18n';

vi.mock('@inertiajs/react', () => ({
    usePage: () => ({ props: { name: 'Misr Studio' } }),
}));

describe('StudioLogo', () => {
    beforeEach(() => {
        showLanguage('ar');
    });

    it.each(['ar', 'en'] as const)(
        'is the bundled logo file with the alt text «Misr Studio» (%s)',
        (language) => {
            showLanguage(language);
            render(<StudioLogo size="sidebar" />);

            const logo = screen.getByRole('img', { name: 'Misr Studio' });

            // Bundled with the app: never a link to another host (offline LAN).
            expect(logo.getAttribute('src')).toMatch(
                /misr-studio-logo.*\.png/u,
            );
            expect(logo.getAttribute('src')).not.toMatch(/^https?:/u);
        },
    );

    it('sits on a white badge in dark mode only (DS-19)', () => {
        render(<StudioLogo size="sidebar" />);

        const logo = screen.getByRole('img', { name: 'Misr Studio' });

        expect(logo).toHaveClass('dark:bg-white');
        expect(logo).not.toHaveClass('bg-white');
    });
});

describe('AppLogo (sidebar header)', () => {
    beforeEach(() => {
        showLanguage('ar');
    });

    it('shows the logo, 36 × 46 px, before the name and the subtitle', () => {
        render(<AppLogo />);

        const logo = screen.getByRole('img', { name: 'Misr Studio' });

        expect(logo).toHaveClass(
            'h-11.5',
            'w-9',
            'dark:rounded-md',
            'dark:p-0.5',
        );
        expect(logo.nextElementSibling).toHaveTextContent('Misr Studio');
        expect(logo.nextElementSibling).toHaveTextContent('نظام بيانات الصور');
    });

    it('keeps the logo when the sidebar collapses to icons; only the text hides', () => {
        render(<AppLogo />);

        const logo = screen.getByRole('img', { name: 'Misr Studio' });

        expect(logo).not.toHaveClass('group-data-[collapsible=icon]:hidden');
        expect(logo.nextElementSibling).toHaveClass(
            'group-data-[collapsible=icon]:hidden',
        );
    });

    it('shows the logo without the subtitle in the phone menu sheet', () => {
        render(<AppLogo subtitle={false} />);

        expect(
            screen.getByRole('img', { name: 'Misr Studio' }),
        ).toBeInTheDocument();
        expect(screen.queryByText('نظام بيانات الصور')).not.toBeInTheDocument();
    });
});

describe('AuthSimpleLayout (login card)', () => {
    beforeEach(() => {
        showLanguage('ar');
    });

    it('shows the logo, 88 × 112 px, centred above the title (DS-28)', () => {
        render(
            <AuthSimpleLayout title="تسجيل الدخول" description="الوصف">
                form
            </AuthSimpleLayout>,
        );

        const logo = screen.getByRole('img', { name: 'Misr Studio' });

        expect(screen.getByTestId('auth-card')).toContainElement(logo);
        expect(logo).toHaveClass(
            'h-28',
            'w-22',
            'dark:rounded-lg',
            'dark:p-1.5',
        );
        expect(logo.parentElement).toHaveClass('items-center');
        expect(logo.nextElementSibling).toContainElement(
            screen.getByRole('heading', { name: 'تسجيل الدخول' }),
        );
    });
});
