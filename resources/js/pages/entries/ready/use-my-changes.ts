import { useState } from 'react';
import type { MyChanges } from './my-changes';
import { afterReload, NO_CHANGES, rowsToShow } from './my-changes';
import type { Filters, ReadyEntry } from './types';

/**
 * The rows to show on the chosen day: the server's list, with what this user
 * changed on this screen (PRD 02 D2-52). Another day, also at midnight,
 * starts with none of it.
 */
export function useMyChanges(
    entries: ReadyEntry[],
    { day, sort }: Filters,
    saving: readonly ReadyEntry[],
): {
    rows: ReadyEntry[];
    changes: MyChanges;
    /** Does nothing once the page moved to another day. */
    change: (update: (changes: MyChanges) => MyChanges) => void;
} {
    const [state, setState] = useState({ day, changes: NO_CHANGES });
    const changes = afterReload(
        state.day === day ? state.changes : NO_CHANGES,
        entries,
    );

    if (state.day !== day || state.changes !== changes) {
        setState({ day, changes });
    }

    return {
        rows: rowsToShow(entries, changes, sort, saving),
        changes,
        change: (update) =>
            setState((current) =>
                current.day === day
                    ? { day, changes: update(current.changes) }
                    : current,
            ),
    };
}
