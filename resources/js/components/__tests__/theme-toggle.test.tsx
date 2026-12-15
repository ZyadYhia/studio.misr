import { fireEvent, render, screen } from '@testing-library/react';
import {
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { ThemeToggle } from '@/components/theme-toggle';
import { showLanguage } from '@/lib/i18n';
import { initializeTheme, showTheme } from '@/lib/theme';
import { setDevicePrefersDark } from '@/tests/setup';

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

vi.mock('@inertiajs/react', () => ({ router: { patch } }));

const html = document.documentElement;

describe('ThemeToggle', () => {
    beforeAll(() => {
        initializeTheme();
    });

    beforeEach(() => {
        patch.mockClear();
        setDevicePrefersDark(false);
        showLanguage('en');
        showTheme(null);
    });

    it('offers Light, Dark and Device, in the user language', () => {
        render(<ThemeToggle />);

        expect(
            screen.getByRole('radiogroup', { name: 'Appearance' }),
        ).toBeVisible();
        expect(screen.getByRole('radio', { name: 'Light' })).toBeVisible();
        expect(screen.getByRole('radio', { name: 'Dark' })).toBeVisible();
        expect(screen.getByRole('radio', { name: 'Device' })).toHaveAttribute(
            'aria-checked',
            'true',
        );
    });

    it('shows dark at once and saves it to the account', () => {
        render(<ThemeToggle />);

        fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));

        expect(html).toHaveClass('dark');
        expect(patch).toHaveBeenCalledWith(
            '/preferences/theme',
            { theme: 'dark' },
            expect.objectContaining({ preserveState: true }),
        );
    });

    it('saves Device as null and follows the device setting', () => {
        showTheme('light');
        render(<ThemeToggle />);

        fireEvent.click(screen.getByRole('radio', { name: 'Device' }));

        expect(patch).toHaveBeenCalledWith(
            '/preferences/theme',
            { theme: null },
            expect.anything(),
        );
        expect(html).not.toHaveClass('dark');

        setDevicePrefersDark(true);

        expect(html).toHaveClass('dark');
    });

    it('ignores the device once the user chose light', () => {
        showTheme('light');

        setDevicePrefersDark(true);

        expect(html).not.toHaveClass('dark');
    });

    it('goes back to the previous theme when saving fails', () => {
        patch.mockImplementation((_url, _data, options) =>
            options?.onError?.(),
        );
        render(<ThemeToggle />);

        fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));

        expect(html).not.toHaveClass('dark');
        patch.mockReset();
    });
});
