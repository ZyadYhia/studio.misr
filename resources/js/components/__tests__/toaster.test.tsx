import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { Toaster } from '@/components/ui/sonner';
import { showLanguage } from '@/lib/i18n';

/*
 * The app's toasts (design-system.md DS-40): on the inline end side, green
 * check, close button.
 */

type FlashListener = (event: { detail: { flash: unknown } }) => void;

const inertia = vi.hoisted(() => ({
    listener: undefined as unknown,
}));

vi.mock('@inertiajs/react', () => ({
    router: {
        on: (_event: string, listener: unknown) => {
            inertia.listener = listener;

            return () => {};
        },
    },
    usePage: () => ({ url: '/', props: { auth: { user: null } } }),
}));

function flash(message: string, type = 'success'): void {
    act(() =>
        (inertia.listener as FlashListener)({
            detail: { flash: { toast: { type, message } } },
        }),
    );
}

const list = () => document.querySelector('[data-sonner-toaster]');

describe('toasts', () => {
    beforeEach(() => {
        // jsdom has no matchMedia (the device's theme).
        vi.stubGlobal('matchMedia', () => ({
            matches: false,
            addEventListener: () => {},
            removeEventListener: () => {},
        }));
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        showLanguage('ar');
    });

    it.each([
        { language: 'ar', side: 'left', dir: 'rtl', close: 'إغلاق' },
        { language: 'en', side: 'right', dir: 'ltr', close: 'Close' },
    ] as const)(
        'shows at the bottom $side in $language and can be closed',
        async ({ language, side, dir, close }) => {
            showLanguage(language);
            render(<Toaster />);

            flash(`saved ${language}`);

            const text = await screen.findByText(`saved ${language}`);
            expect(list()).toHaveAttribute('data-y-position', 'bottom');
            expect(list()).toHaveAttribute('data-x-position', side);
            expect(list()).toHaveAttribute('dir', dir);
            expect(
                text
                    .closest('[data-sonner-toast]')
                    ?.querySelector('.lucide-circle-check'),
            ).not.toBeNull();

            fireEvent.click(screen.getByRole('button', { name: close }));
            await waitFor(() =>
                expect(screen.queryByText(`saved ${language}`)).toBeNull(),
            );
        },
    );

    it.each(['warning', 'error'])(
        'shows a %s with a triangle',
        async (type) => {
            render(<Toaster />);

            flash(`a ${type}`, type);

            const text = await screen.findByText(`a ${type}`);
            expect(
                text
                    .closest('[data-sonner-toast]')
                    ?.querySelector('.lucide-triangle-alert'),
            ).not.toBeNull();
        },
    );
});
