import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { LiveIndicator } from '@/components/live-indicator';
import { showLanguage } from '@/lib/i18n';

// Echo's connection state is mocked; the real connection is covered by
// Playwright against Reverb.
const status = vi.hoisted(() => {
    vi.stubEnv('VITE_REVERB_APP_KEY', 'test-key');

    return { value: 'connected' };
});

vi.mock('@laravel/echo-react', () => ({
    useConnectionStatus: () => status.value,
}));

describe('LiveIndicator', () => {
    beforeEach(() => {
        status.value = 'connected';
    });

    it.each([
        ['ar', 'متصل — التحديث مباشر'],
        ['en', 'Connected — live updates'],
    ] as const)('shows a green dot when connected (%s)', (language, text) => {
        showLanguage(language);
        render(<LiveIndicator />);

        const indicator = screen.getByTestId('live-indicator');

        expect(indicator).toHaveTextContent(text);
        expect(indicator).toHaveAttribute('data-connected', 'true');
        expect(indicator.querySelector('.bg-live-connected')).not.toBeNull();
    });

    it.each([
        ['ar', 'reconnecting', 'غير متصل — جاري إعادة الاتصال'],
        ['en', 'connecting', 'Offline — reconnecting'],
        ['en', 'failed', 'Offline — reconnecting'],
    ] as const)(
        'shows an amber dot otherwise (%s, %s)',
        (language, state, text) => {
            showLanguage(language);
            status.value = state;
            render(<LiveIndicator />);

            const indicator = screen.getByTestId('live-indicator');

            expect(indicator).toHaveTextContent(text);
            expect(
                indicator.querySelector('.bg-live-disconnected'),
            ).not.toBeNull();
        },
    );

    it('is hidden at phone width', () => {
        render(<LiveIndicator />);

        expect(screen.getByTestId('live-indicator')).toHaveClass(
            'hidden',
            'md:flex',
        );
    });
});
