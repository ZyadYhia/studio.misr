import { router } from '@inertiajs/react';
import { useEcho } from '@laravel/echo-react';

/**
 * Marks a reload a live update started, so it doesn't count as use for the
 * 30-minute session rule (PRD 03 D3-45). Read by the ExpireIdleSessions
 * middleware (LIVE_UPDATE_HEADER).
 */
export const LIVE_UPDATE_HEADER = 'X-Live-Update';

/**
 * Keeps a page's data live (TDR-018, T-007).
 *
 * Joins the private channel of a data area while the page is mounted and,
 * when one of the given events arrives, reloads only the listed Inertia props
 * (a partial reload), so the server stays the single source of the data and
 * permissions are checked again on every reload. The reload carries the
 * live-update marker, so a screen left open doesn't keep an idle session
 * alive. Events carry only record IDs (App\Events\LiveUpdate).
 *
 * @param channel One of the six data-area channels; the server authorises it
 *                by permission ("عميل" joins none).
 * @param events  The broadcast event names to react to, as the backend's
 *                `broadcastAs()` returns them (written with a leading dot) or
 *                the event's class name. An empty list joins the channel only.
 * @param only    The page props to reload, e.g. `['prefixes']`.
 *
 * @example
 *     useLiveReload('settings', ['.prefixes.changed'], ['prefixes']);
 */
export function useLiveReload(
    channel: App.Enums.BroadcastChannel,
    events: string[],
    only: string[],
): void {
    useEcho(
        channel,
        events,
        () => {
            router.reload({ only, headers: { [LIVE_UPDATE_HEADER]: '1' } });
        },
        [only.join(',')],
        'private',
    );
}
