import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLiveReload } from '../use-live-reload';

const { useEcho, reload } = vi.hoisted(() => {
    vi.stubEnv('VITE_REVERB_APP_KEY', 'test-key');

    return { useEcho: vi.fn(), reload: vi.fn() };
});

vi.mock('@laravel/echo-react', () => ({ useEcho }));
vi.mock('@inertiajs/react', () => ({ router: { reload } }));

describe('useLiveReload', () => {
    beforeEach(() => {
        useEcho.mockReset();
        reload.mockReset();
    });

    it('joins the private channel for the given events', () => {
        renderHook(() =>
            useLiveReload('settings', ['.prefixes.changed'], ['prefixes']),
        );

        expect(useEcho).toHaveBeenCalledWith(
            'settings',
            ['.prefixes.changed'],
            expect.any(Function),
            ['settings', '.prefixes.changed', 'prefixes'],
            'private',
        );
    });

    it('reloads only the listed props, marked as a live update, when an event arrives', () => {
        renderHook(() =>
            useLiveReload('entries', ['.entry.created'], ['waiting', 'count']),
        );

        const onEvent = useEcho.mock.calls[0]?.[2] as () => void;
        onEvent();

        expect(reload).toHaveBeenCalledExactlyOnceWith({
            only: ['waiting', 'count'],
            // Never cancels a request the user has running (TDR-018).
            async: true,
            headers: { 'X-Live-Update': '1' },
        });
    });

    it('does nothing when Reverb has no app key', async () => {
        vi.stubEnv('VITE_REVERB_APP_KEY', '');
        vi.resetModules();
        const { useLiveReload: withoutKey } =
            await import('../use-live-reload');

        renderHook(() =>
            withoutKey('settings', ['.prefixes.changed'], ['prefixes']),
        );

        expect(useEcho).not.toHaveBeenCalled();
        vi.stubEnv('VITE_REVERB_APP_KEY', 'test-key');
    });
});
