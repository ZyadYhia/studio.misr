import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import Forbidden from '@/pages/errors/forbidden';

const page = vi.hoisted(() => ({ home: '/entries/waiting' as string | null }));
const setLayoutProps = vi.hoisted(() => vi.fn());

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps,
    usePage: () => ({
        url: '/roles',
        props: { navigation: { home: page.home } },
    }),
    Link: ({
        href,
        children,
        ...props
    }: {
        href: string;
        children: ReactNode;
    }) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
}));

describe('Forbidden', () => {
    beforeEach(() => {
        showLanguage('ar');
        page.home = '/entries/waiting';
        setLayoutProps.mockClear();
    });

    it('is a centred empty state with the Ban icon and a way back', () => {
        render(<Forbidden />);

        const state = screen.getByTestId('forbidden');

        expect(state).toHaveClass('items-center', 'text-center');
        expect(state.querySelector('svg.lucide-ban')).not.toBeNull();
        expect(
            screen.getByRole('heading', { name: 'غير مسموح' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('ليس لديك صلاحية لفتح هذه الصفحة'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'الرجوع للصفحة الرئيسية' }),
        ).toHaveAttribute('href', '/entries/waiting');
    });

    it('has no way back when the user may open no screen', () => {
        page.home = null;
        render(<Forbidden />);

        expect(screen.queryByRole('link')).toBeNull();
    });

    it('shows its title in the header breadcrumb, in English too', () => {
        showLanguage('en');
        render(<Forbidden />);

        expect(
            screen.getByRole('link', { name: 'Back to my home page' }),
        ).toBeInTheDocument();
        expect(setLayoutProps).toHaveBeenCalledWith({
            breadcrumbs: [{ title: 'Not allowed', href: '/roles' }],
        });
    });
});
