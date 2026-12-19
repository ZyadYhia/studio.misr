import { useDirection } from '@radix-ui/react-direction';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { LanguageSwitch } from '@/components/language-switch';
import { DirectionProvider } from '@/components/ui/direction';
import { useLanguage } from '@/hooks/use-language';
import { showLanguage } from '@/lib/i18n';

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

function RadixDirection() {
    return <output>{useDirection()}</output>;
}

function WithDirection() {
    const { direction } = useLanguage();

    return (
        <DirectionProvider dir={direction}>
            <LanguageSwitch />
            <RadixDirection />
        </DirectionProvider>
    );
}

describe('LanguageSwitch', () => {
    beforeEach(() => {
        patch.mockReset();
        showLanguage('ar');
    });

    it('shows Arabic right to left by default', () => {
        render(<WithDirection />);

        expect(html).toHaveAttribute('lang', 'ar');
        expect(html).toHaveAttribute('dir', 'rtl');
        expect(screen.getByRole('radiogroup', { name: 'اللغة' })).toBeVisible();
        expect(screen.getByRole('status')).toHaveTextContent('rtl');
    });

    it('flips to English left to right and saves it to the account', () => {
        render(<WithDirection />);

        fireEvent.click(screen.getByRole('radio', { name: 'English' }));

        expect(html).toHaveAttribute('lang', 'en');
        expect(html).toHaveAttribute('dir', 'ltr');
        expect(
            screen.getByRole('radiogroup', { name: 'Language' }),
        ).toBeVisible();
        expect(screen.getByRole('status')).toHaveTextContent('ltr');
        expect(patch).toHaveBeenCalledWith(
            '/preferences/locale',
            { locale: 'en' },
            expect.objectContaining({ preserveState: true }),
        );
    });

    it('goes back to the previous language when saving fails', () => {
        patch.mockImplementation((_url, _data, options) =>
            options?.onError?.(),
        );
        render(<WithDirection />);

        fireEvent.click(screen.getByRole('radio', { name: 'English' }));

        expect(html).toHaveAttribute('dir', 'rtl');
    });

    it('is a full-width segmented control in the user menu (DS-29)', () => {
        render(<LanguageSwitch full />);

        const group = screen.getByRole('radiogroup');

        expect(group).toHaveClass('bg-muted', 'w-full', 'rounded-lg');
        expect(screen.getByTestId('language-ar')).toHaveAttribute(
            'data-state',
            'on',
        );
        expect(screen.getByTestId('language-ar')).toHaveClass(
            'data-[state=on]:bg-background',
        );
    });
});
