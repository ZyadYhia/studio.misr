import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { Button } from '@/components/ui/button';
import { useResetLanguage } from '@/hooks/use-language';
import TabletLayout from '@/layouts/tablet-layout';
import { showLanguage } from '@/lib/i18n';
import { showTheme } from '@/lib/theme';

// Saving goes through Inertia's router; the request itself is not sent here.
const patch = vi.hoisted(() =>
    vi.fn<
        (
            url: string,
            data: Record<string, unknown>,
            options?: { onError?: () => void },
        ) => void
    >(),
);

vi.mock('@inertiajs/react', () => ({
    router: { patch },
    usePage: () => ({ props: { name: 'Misr Studio' } }),
}));

const html = document.documentElement;

// Stands in for the customer form (T-010), which resets after Save / Cancel.
function CustomerForm() {
    const resetLanguage = useResetLanguage();

    return <Button onClick={resetLanguage}>Save</Button>;
}

describe('TabletLayout', () => {
    beforeEach(() => {
        patch.mockClear();
        showLanguage('ar');
        showTheme(null);
    });

    it('uses the larger tablet sizes', () => {
        render(
            <TabletLayout>
                <CustomerForm />
            </TabletLayout>,
        );

        expect(
            screen
                .getByRole('button', { name: 'Save' })
                .closest('.size-tablet'),
        ).not.toBeNull();
        expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
            'h-control',
        );
    });

    it('switches language for now only, never saving it', () => {
        render(
            <TabletLayout>
                <CustomerForm />
            </TabletLayout>,
        );

        fireEvent.click(screen.getByRole('radio', { name: 'English' }));

        expect(html).toHaveAttribute('dir', 'ltr');
        expect(patch).not.toHaveBeenCalled();
    });

    it('returns to Arabic when the form resets it after Save / Cancel', () => {
        render(
            <TabletLayout>
                <CustomerForm />
            </TabletLayout>,
        );

        fireEvent.click(screen.getByRole('radio', { name: 'English' }));
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));

        expect(html).toHaveAttribute('lang', 'ar');
        expect(html).toHaveAttribute('dir', 'rtl');
    });

    it('saves the light/dark choice, which stays as the customer left it', () => {
        render(<TabletLayout>form</TabletLayout>);

        fireEvent.click(screen.getByRole('radio', { name: 'داكن' }));

        expect(html).toHaveClass('dark');
        expect(patch).toHaveBeenCalledWith(
            '/preferences/theme',
            { theme: 'dark' },
            expect.anything(),
        );
    });

    it('shows the app name and, on the header, light and dark as icons only (DS-9)', () => {
        render(<TabletLayout>form</TabletLayout>);

        expect(screen.getByTestId('tablet-header')).toHaveTextContent(
            'Misr Studio',
        );
        expect(screen.getByTestId('tablet-header')).toHaveClass(
            'before:bg-brand',
        );
        expect(
            screen.getAllByRole('radio', { name: /فاتح|داكن/ }),
        ).toHaveLength(2);
        expect(
            screen.queryByRole('radio', { name: 'حسب الجهاز' }),
        ).not.toBeInTheDocument();
        expect(screen.getByRole('radio', { name: 'داكن' })).toHaveTextContent(
            '',
        );
    });

    it('shows the look on screen as chosen while the account follows the device', () => {
        render(<TabletLayout>form</TabletLayout>);

        expect(screen.getByRole('radio', { name: 'فاتح' })).toHaveAttribute(
            'aria-checked',
            'true',
        );
        expect(patch).not.toHaveBeenCalled();
    });

    it('has no live-connection indicator (DS-27)', () => {
        render(<TabletLayout>form</TabletLayout>);

        expect(screen.queryByTestId('live-indicator')).not.toBeInTheDocument();
    });

    it('shows the logo before the app name, 48 × 62 px (DS-2)', () => {
        render(<TabletLayout>form</TabletLayout>);

        const logo = screen.getByRole('img', { name: 'Misr Studio' });

        expect(screen.getByTestId('tablet-header')).toContainElement(logo);
        expect(logo).toHaveClass(
            'h-[62px]',
            'w-12',
            'dark:rounded-lg',
            'dark:p-[3px]',
        );
        expect(logo.nextElementSibling).toHaveTextContent('Misr Studio');
    });
});
