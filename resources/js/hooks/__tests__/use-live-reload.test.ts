import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLiveReload } from '../use-live-reload';

const { useEcho, reload } = vi.hoisted(() => {
    vi.stubEnv('VITE_REVERB_APP_KEY', 'test-key');

    return { useEcho: vi.fn(), reload: vi.fn() };
});

vi.mock('@laravel/echo-react', () => ({ useEcho }));
vi.mock('@inertiajs/react', () => ({ router: { reload, on: vi.fn() } }));

describe('useLiveReload', () => {
    beforeEach(() => {
        useEcho.mockReset();
        reload.mockReset();
        // Answered at once: the order is tested in live-reloads.test.ts.
        reload.mockImplementation(
            ({ onFinish }: { onFinish: (visit: object) => void }) =>
                onFinish({}),
        );
    });

    it('joins the private channel for the given events', () => {
        renderHook(() =>
            useLiveReload('settings', ['.prefixes.changed'], ['prefixes']),
        );

        expect(useEcho).toHaveBeenCalledWith(
            'settings',
            ['.prefixes.changed'],
            expect.any(Function),
            ['settings', '.prefixes.changed', 'prefixes', 0, undefined],
            'private',
        );
    });

    it('with a delay, reloads once, a moment after the last event of a burst', async () => {
        vi.useFakeTimers();

        try {
            renderHook(() =>
                useLiveReload(
                    'history',
                    ['.activity.recorded'],
                    ['activities'],
                    1000,
                ),
            );

            const onEvent = useEcho.mock.calls[0]?.[2] as () => void;
            onEvent();
            vi.advanceTimersByTime(600);
            onEvent();
            onEvent();
            await vi.advanceTimersByTimeAsync(999);

            expect(reload).not.toHaveBeenCalled();

            await vi.advanceTimersByTimeAsync(1);

            expect(reload).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    only: ['activities'],
                    async: true,
                    headers: { 'X-Live-Update': '1' },
                }),
            );
        } finally {
            vi.useRealTimers();
        }
    });

    it('reloads only the listed props, marked as a live update, when an event arrives', async () => {
        renderHook(() =>
            useLiveReload('entries', ['.entry.created'], ['waiting', 'count']),
        );

        const onEvent = useEcho.mock.calls[0]?.[2] as () => void;
        onEvent();
        await Promise.resolve();

        expect(reload).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                only: ['waiting', 'count'],
                // Never cancels a request the user has running (TDR-018).
                async: true,
                headers: { 'X-Live-Update': '1' },
            }),
        );
    });

    it('follows one record when it is given an ID', async () => {
        renderHook(() =>
            useLiveReload('entries', ['.entry.updated'], ['entry'], 0, 7),
        );

        const onEvent = useEcho.mock.calls[0]?.[2] as (event: {
            ids: number[];
        }) => void;
        onEvent({ ids: [6, 8] });
        await Promise.resolve();
        expect(reload).not.toHaveBeenCalled();

        onEvent({ ids: [6, 7] });
        await Promise.resolve();
        expect(reload).toHaveBeenCalledOnce();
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
