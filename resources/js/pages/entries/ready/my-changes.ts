import type { Filters, PrintStatusData, ReadyEntry } from './types';

/**
 * What this user changed on this screen, by entry (PRD 02 D2-51 – D2-53,
 * D2-56). The server's list holds not-printed entries only, so the page keeps
 * the rows the user marked printed until a refresh or a day change.
 */
export type MyChanges = Readonly<Record<number, MyChange>>;

type MyChange = {
    /** The entry with its latest print status this page knows. */
    entry: ReadyEntry;
    /** The photos the user marked here, for «رجوع الكل» (D2-51). */
    marked: readonly number[];
    /** Shown also while the server's list doesn't have it. */
    kept: boolean;
};

export const NO_CHANGES: MyChanges = {};

export function printedPhotos(print: PrintStatusData): number[] {
    return print.photos
        .filter(({ status }) => status === 'printed')
        .map(({ id }) => id);
}

/** Ready to be marked: an entry missing a photo number isn't (D2-42). */
export function canBeMarked({ print }: ReadyEntry): boolean {
    return (
        print.status === 'not_printed' &&
        print.photos.length >= print.photosExpected
    );
}

/** The changes after one of this user's saves; `before` is what was sent. */
export function afterSave(
    changes: MyChanges,
    before: ReadyEntry,
    latest: PrintStatusData,
): MyChanges {
    const printedBefore = printedPhotos(before.print);
    const printed = printedPhotos(latest);
    const mine = changes[before.id]?.marked ?? [];

    return withChange(changes, {
        entry: { ...before, print: latest },
        marked: printed.filter(
            (id) => mine.includes(id) || !printedBefore.includes(id),
        ),
        kept: latest.status === 'printed',
    });
}

/**
 * The changes after a save refused because someone else changed the entry: a
 * row the page keeps stays, with its latest status (D2-56 e).
 */
export function afterRefusal(
    changes: MyChanges,
    latest: PrintStatusData,
): MyChanges {
    const change = changes[latest.entryId];

    return change === undefined ? changes : updated(changes, change, latest);
}

/** «تمت الطباعة» for every photo of an entry (D2-51). */
export function allPrinted(
    print: PrintStatusData,
    version: number,
): PrintStatusData {
    return {
        ...print,
        version,
        status: 'printed',
        photosPrinted: print.photosExpected,
        photos: print.photos.map((photo) => ({ ...photo, status: 'printed' })),
    };
}

/** An entry whose given photos were set back (D2-51). */
export function setBack(
    print: PrintStatusData,
    version: number,
    photos: readonly number[],
): PrintStatusData {
    const left = print.photos.map((photo) =>
        photos.includes(photo.id)
            ? { ...photo, status: 'not_printed' as const }
            : photo,
    );

    return {
        ...print,
        version,
        status: 'not_printed',
        photosPrinted: left.filter(({ status }) => status === 'printed').length,
        photos: left,
    };
}

/**
 * The changes once the server's list arrived. An entry on it that is as new
 * as the page's is no longer kept: if someone else prints it next, it leaves
 * at once (D2-52). Gives the same object when nothing differs.
 */
export function afterReload(
    changes: MyChanges,
    entries: ReadyEntry[],
): MyChanges {
    return entries.reduce((current, entry) => {
        const change = current[entry.id];

        if (
            change === undefined ||
            entry.print.version < change.entry.print.version ||
            (entry.print.version === change.entry.print.version && !change.kept)
        ) {
            return current;
        }

        return updated(current, { ...change, entry, kept: false }, entry.print);
    }, changes);
}

/**
 * The rows to show: the server's, with the kept ones in their place. A row is
 * the page's own while the server's is older (a reload that started before
 * the save). The rows being saved stay until the answer: the live update of
 * the save itself can take them off the server's list first.
 */
export function rowsToShow(
    entries: ReadyEntry[],
    changes: MyChanges,
    sort: Filters['sort'],
    saving: readonly ReadyEntry[] = [],
): ReadyEntry[] {
    const onServer = new Set(entries.map(({ id }) => id));
    const kept = new Map(
        [
            ...saving,
            ...Object.values(changes)
                .filter((change) => change.kept)
                .map(({ entry }) => entry),
        ]
            .filter(({ id }) => !onServer.has(id))
            .map((entry) => [entry.id, entry]),
    );
    const direction = sort === 'newest' ? -1 : 1;

    return [
        ...entries.map((entry) => {
            const mine = changes[entry.id]?.entry;

            return mine !== undefined &&
                mine.print.version > entry.print.version
                ? mine
                : entry;
        }),
        ...kept.values(),
    ].sort(
        (one, other) =>
            direction * (one.enteredAt - other.enteredAt || one.id - other.id),
    );
}

function updated(
    changes: MyChanges,
    change: MyChange,
    latest: PrintStatusData,
): MyChanges {
    const printed = printedPhotos(latest);

    return withChange(changes, {
        entry: { ...change.entry, print: latest },
        marked: change.marked.filter((id) => printed.includes(id)),
        kept: change.kept,
    });
}

/** Forgets an entry with nothing left to remember about it. */
function withChange(changes: MyChanges, change: MyChange): MyChanges {
    const { [change.entry.id]: _, ...others } = changes;

    return change.kept || change.marked.length > 0
        ? { ...others, [change.entry.id]: change }
        : others;
}
