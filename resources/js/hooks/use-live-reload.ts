import { useEcho } from '@laravel/echo-react';
import { useEffect, useMemo, useRef } from 'react';
import type { LiveProps } from '@/hooks/live-reloads';
import { askForReload, forgetReload, keepLive } from '@/hooks/live-reloads';

/**
 * Whether live updates are set up: Reverb's app key is in .env (filled in by
 * `php artisan reverb:install`). Without it the app runs without live updates;
 * Echo isn't started, since pusher-js refuses an empty key.
 */
export function liveUpdatesConfigured(): boolean {
    return Boolean(import.meta.env.VITE_REVERB_APP_KEY);
}

/**
 * Keeps a page's data live (TDR-018, T-007).
 *
 * Joins the private channel of a data area while the page is mounted and,
 * when one of the given events arrives, reloads only the listed Inertia props
 * (a partial, async reload that never cancels the user's own request), so the
 * server stays the single source of the data and permissions are checked again
 * on every reload. The page runs one live reload at a time (live-reloads.ts).
 * The reload carries the live-update marker, so a screen left open doesn't
 * keep an idle session alive. After the browser's Back or Forward button the
 * props are asked for again, as the user's own request (T-051). Events carry
 * only record IDs (App\Events\LiveUpdate). Does nothing when live updates
 * aren't set up (liveUpdatesConfigured).
 *
 * @param channel One of the six data-area channels; the server authorises it
 *                by permission ("عميل" joins none).
 * @param events  The broadcast event names to react to, as the backend's
 *                `broadcastAs()` returns them (written with a leading dot) or
 *                the event's class name. An empty list joins the channel only.
 * @param only    The page props to reload, e.g. `['prefixes']`.
 * @param delayMs Optional: wait this long after the last event before
 *                reloading, so a burst of events reloads once (the history
 *                uses 1 s, TDR-018). Default 0: reload at once.
 * @param id      Optional: react only to events about this record (the edit
 *                screen follows one entry).
 *
 * @example
 *     useLiveReload('settings', ['.prefixes.changed'], ['prefixes']);
 */
export const useLiveReload: (
    channel: App.Enums.BroadcastChannel,
    events: string[],
    only: string[],
    delayMs?: number,
    id?: number,
) => void =
    // The key is fixed at build time, so a page always calls the same hook.
    liveUpdatesConfigured() ? useLiveReloadOnEcho : () => {};

function useLiveReloadOnEcho(
    channel: App.Enums.BroadcastChannel,
    events: string[],
    only: string[],
    delayMs = 0,
    id?: number,
): void {
    const timer = useRef<number | undefined>(undefined);
    const names = only.join(',');
    const props = useMemo<LiveProps>(
        () => ({ only: names.split(',') }),
        [names],
    );

    useEffect(() => () => window.clearTimeout(timer.current), []);
    useEffect(() => {
        keepLive(props);

        return () => forgetReload(props);
    }, [props]);

    useEcho<{ ids: number[] }>(
        channel,
        events,
        (event) => {
            if (id !== undefined && !event.ids.includes(id)) {
                return;
            }

            if (delayMs <= 0) {
                askForReload(props);

                return;
            }

            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(
                () => askForReload(props),
                delayMs,
            );
        },
        [channel, events.join(','), names, delayMs, id],
        'private',
    );
}
