import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LIVE_UPDATE_HEADER, useLiveReload } from '../use-live-reload';

const { useEcho, reload } = vi.hoisted(() => ({
    useEcho: vi.fn(),
    reload: vi.fn(),
}));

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
            ['prefixes'],
            'private',
        );
    });

    it('marks its reloads as live updates for the session rule', () => {
        expect(LIVE_UPDATE_HEADER).toBe('X-Live-Update');
    });

    it('reloads only the listed props when an event arrives', () => {
        renderHook(() =>
            useLiveReload('entries', ['.entry.created'], ['waiting', 'count']),
        );

        const onEvent = useEcho.mock.calls[0]?.[2] as () => void;
        onEvent();

        expect(reload).toHaveBeenCalledExactlyOnceWith({
            only: ['waiting', 'count'],
            headers: { 'X-Live-Update': '1' },
        });
    });
});
