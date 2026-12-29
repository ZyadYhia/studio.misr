import { useEffect, useState } from 'react';

const TICK_MS = 5000;

/**
 * How many seconds ago the page got this data, counted while it is open. The
 * server sends how long is left, and this is taken off it, so a PC clock that
 * is wrong changes nothing (PRD 02 D2-59 j).
 *
 * @param counting False when nothing in the data runs out: nothing ticks.
 */
export function useSecondsSince(data: unknown, counting: boolean): number {
    const [counted, setCounted] = useState({ data, seconds: 0 });

    useEffect(() => {
        if (!counting) {
            return;
        }

        const start = Date.now();
        const timer = window.setInterval(
            () => setCounted({ data, seconds: (Date.now() - start) / 1000 }),
            TICK_MS,
        );

        return () => window.clearInterval(timer);
    }, [data, counting]);

    return counted.data === data ? counted.seconds : 0;
}

/** Whether «تعديل» on any of these entries runs out while the list is open. */
export function runsOut(
    entries: {
        edit: App.DataTransferObjects.Output.EntryEditAccessData | null;
    }[],
): boolean {
    return entries.some(
        ({ edit }) =>
            edit !== null &&
            !edit.anyTime &&
            (edit.dataSecondsLeft !== null || edit.numberSecondsLeft !== null),
    );
}

/** Whole minutes, counting the one that is running. */
export function minutes(seconds: number): number {
    return Math.ceil(seconds / 60);
}
