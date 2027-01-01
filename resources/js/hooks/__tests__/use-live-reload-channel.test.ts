import { configureEcho, echo } from '@laravel/echo-react';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLiveReload } from '../use-live-reload';

/*
 * The hook on the real @laravel/echo-react: the page joins the private
 * channel while mounted and leaves it on unmount (TDR-018). Echo's socket
 * never connects here; only joining and leaving are watched.
 */

vi.hoisted(() => vi.stubEnv('VITE_REVERB_APP_KEY', 'test-key'));
vi.mock('@inertiajs/react', () => ({
    router: { reload: vi.fn(), on: vi.fn() },
}));

describe('useLiveReload on Echo', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('joins the private channel while mounted and leaves it on unmount', () => {
        configureEcho({
            broadcaster: 'reverb',
            key: 'test-key',
            wsHost: 'localhost',
            autoConnect: false,
        });

        const join = vi.spyOn(echo(), 'private');
        const leave = vi.spyOn(echo(), 'leaveChannel');

        const { unmount } = renderHook(() =>
            useLiveReload('settings', ['.prefixes.changed'], ['prefixes']),
        );

        expect(join).toHaveBeenCalledWith('settings');
        expect(leave).not.toHaveBeenCalled();

        unmount();

        expect(leave).toHaveBeenCalledWith('private-settings');
    });
});
