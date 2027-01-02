import { useEffect, useRef } from 'react';
import { askForReload, forgetReload, keepLive } from '@/hooks/live-reloads';

/** How often the day is checked; also works after the PC was asleep. */
const CHECK_MS = 60_000;

/**
 * The new day counts one minute after midnight, so a PC clock slightly ahead
 * of the server's doesn't get the old day's data again.
 */
const MARGIN_MS = 60_000;

const cairoDay = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
});

function today(): string {
    return cairoDay.format(Date.now() - MARGIN_MS);
}

/**
 * Reloads the given page props when a new Cairo day starts while the page is
 * open, for data that means "today" (PRD 02 D2-3, D2-50). It is a live reload
 * like any other (live-reloads.ts): it waits for the one under way, never
 * cancels the user's own request and doesn't count as use for the 30-minute
 * session rule (PRD 03 D3-45). A failed reload is tried again at the next
 * check.
 */
export function useNewDayReload(only: string[]): void {
    const day = useRef(today());
    const names = only.join(',');

    useEffect(() => {
        let asked = day.current;
        const props = {
            only: names.split(','),
            onSuccess: () => {
                day.current = asked;
            },
        };
        keepLive(props);

        const timer = window.setInterval(() => {
            const now = today();

            if (now === day.current) {
                return;
            }

            asked = now;
            askForReload(props);
        }, CHECK_MS);

        return () => {
            window.clearInterval(timer);
            forgetReload(props);
        };
    }, [names]);
}
