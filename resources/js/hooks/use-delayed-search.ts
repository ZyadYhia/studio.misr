import { useEffect, useState } from 'react';

/** How long typing waits before searching. */
const TYPING_DELAY_MS = 300;

/**
 * A search field that searches once typing stops.
 *
 * The field stays as typed (and keeps its focus) when the page answers its
 * own search, and follows the page when it changes from elsewhere (back /
 * forward).
 *
 * @param shown    The search the page shows now, empty when there is none.
 * @param onSearch Called with the trimmed text, undefined when it is empty.
 * @returns The field's text and its setter.
 */
export function useDelayedSearch(
    shown: string,
    onSearch: (search: string | undefined) => void,
): [string, (text: string) => void] {
    const [text, setText] = useState(shown);
    // The last value this field searched for, and the last the page showed.
    const [searched, setSearched] = useState(shown);
    const [known, setKnown] = useState(shown);

    if (shown !== known) {
        setKnown(shown);

        if (shown !== searched) {
            setText(shown);
            setSearched(shown);
        }
    }

    useEffect(() => {
        const typed = text.trim();

        if (typed === searched) {
            return;
        }

        const timer = window.setTimeout(() => {
            setSearched(typed);
            onSearch(typed || undefined);
        }, TYPING_DELAY_MS);

        return () => window.clearTimeout(timer);
    }, [text, searched, onSearch]);

    return [text, setText];
}
