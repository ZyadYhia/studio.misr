import { router } from '@inertiajs/react';
import { useEcho } from '@laravel/echo-react';
import { useEffect, useRef } from 'react';

/**
 * Marks a reload a live update started, so it doesn't count as use for the
 * 30-minute session rule (PRD 03 D3-45). Read by the ExpireIdleSessions
 * middleware (LIVE_UPDATE_HEADER).
 */
export const LIVE_UPDATE_HEADER = 'X-Live-Update';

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
 * (a partial, async reload that never cancels the user's own request), so the server stays the single source of the data and
 * permissions are checked again on every reload. The reload carries the
 * live-update marker, so a screen left open doesn't keep an idle session
 * alive. Events carry only record IDs (App\Events\LiveUpdate). Does nothing
 * when live updates aren't set up (liveUpdatesConfigured).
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

    useEffect(() => () => window.clearTimeout(timer.current), []);

    useEcho<{ ids: number[] }>(
        channel,
        events,
        (event) => {
            if (id !== undefined && !event.ids.includes(id)) {
                return;
            }

            // Async, so it never cancels a request the user has running
            // (TDR-018).
            const reload = () =>
                router.reload({
                    only,
                    async: true,
                    headers: { [LIVE_UPDATE_HEADER]: '1' },
                });

            if (delayMs <= 0) {
                reload();

                return;
            }

            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(reload, delayMs);
        },
        [channel, events.join(','), only.join(','), delayMs, id],
        'private',
    );
}
