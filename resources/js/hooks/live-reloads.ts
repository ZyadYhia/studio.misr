import type { ActiveVisit } from '@inertiajs/core';
import { router } from '@inertiajs/react';

/**
 * Marks a reload a live update started, so it doesn't count as use for the
 * 30-minute session rule (PRD 03 D3-45). Read by the ExpireIdleSessions
 * middleware (LIVE_UPDATE_HEADER).
 */
export const LIVE_UPDATE_HEADER = 'X-Live-Update';

/** What one hook on the page keeps live. */
export type LiveProps = {
    only: string[];
    /** Called once the props are on the page and up to date. */
    onSuccess?: () => void;
};

type Reload = {
    asked: Set<LiveProps>;
    cancel: () => void;
    /** Its answer may be older than the page: it is asked for again. */
    dropped: boolean;
};

/*
 * One live reload at a time (TDR-018, T-050). Async reloads can be answered in
 * another order than they were sent, so an older answer could replace newer
 * data. What is asked for while a reload is under way waits for it, and then
 * goes in one more reload.
 */
const waiting = new Set<LiveProps>();
let underWay: Reload | null = null;

/** The user's own requests under way, by visit ID. */
const ownRequests = new Set<string>();

/**
 * What a live reload brought while an own request was under way: the request's
 * answer can be the older of the two.
 */
const answeredMeanwhile = new Set<LiveProps>();

/** Inertia cancelled the reload: the page is being left. */
let leaving = false;

/** What every live hook on screen keeps live. */
const onScreen = new Set<LiveProps>();

/** Its hook is on screen: Back and Forward ask for its props again. */
export function keepLive(props: LiveProps): void {
    onScreen.add(props);
}

/** Asks for the props; all those asked for on the same event go together. */
export function askForReload(props: LiveProps): void {
    waiting.add(props);
    reloadSoon();
}

/** Its hook left the screen: its props aren't asked for any more. */
export function forgetReload(props: LiveProps): void {
    onScreen.delete(props);
    waiting.delete(props);
    answeredMeanwhile.delete(props);
    underWay?.asked.delete(props);
}

function reloadSoon(): void {
    // Echo calls every hook that listens to an event in the same tick.
    queueMicrotask(reload);
}

function reload(): void {
    if (underWay !== null || leaving || waiting.size === 0) {
        return;
    }

    const current: Reload = {
        asked: new Set(waiting),
        cancel: () => {},
        dropped: false,
    };
    underWay = current;
    waiting.clear();

    // Async, so it never cancels a request the user has running (TDR-018).
    router.reload({
        only: namesOf(current.asked),
        async: true,
        headers: { [LIVE_UPDATE_HEADER]: '1' },
        onCancelToken: ({ cancel }) => {
            current.cancel = cancel;
        },
        onSuccess: () => {
            if (!current.dropped && ownRequests.size === 0) {
                current.asked.forEach(({ onSuccess }) => onSuccess?.());
            }
        },
        onFinish: (visit) => finished(current, visit),
    });
}

/** The names of all the props, each once. */
function namesOf(all: Set<LiveProps>): string[] {
    return [...new Set([...all].flatMap(({ only }) => only))];
}

/**
 * Back and Forward show the copy saved in the browser history: asks the server
 * once for everything the page keeps live (TDR-018, T-051). It is the user's
 * own request: it has no live-update marker, and their next request cancels
 * it. Not `router.reload`, which is always async.
 */
function refreshFromHistory(): void {
    // Brought by this request too; still asked for when it fails.
    const covered = [...waiting];

    router.visit(window.location.href, {
        only: namesOf(onScreen),
        preserveState: true,
        preserveScroll: true,
        replace: true,
        showProgress: false,
        onSuccess: () => covered.forEach((props) => waiting.delete(props)),
    });
}

function finished(current: Reload, visit: ActiveVisit): void {
    const cancelled = wasCancelled(visit);
    underWay = null;

    if (cancelled || current.dropped) {
        move(current.asked, waiting);
        leaving ||= !current.dropped;
    } else if (ownRequests.size > 0) {
        move(current.asked, answeredMeanwhile);
    }

    reloadSoon();
}

function move(from: Set<LiveProps>, to: Set<LiveProps>): void {
    from.forEach((props) => to.add(props));
    from.clear();
}

function wasCancelled(visit: ActiveVisit): boolean {
    return visit.cancelled || visit.interrupted;
}

router.on('start', ({ detail: { visit } }) => {
    if (!(LIVE_UPDATE_HEADER in visit.headers)) {
        ownRequests.add(visit.id);
    }
});

router.on('finish', ({ detail: { visit } }) => {
    if (!ownRequests.delete(visit.id)) {
        return;
    }

    // Without an answer it put nothing older on the page.
    if (wasCancelled(visit)) {
        if (ownRequests.size === 0) {
            answeredMeanwhile.clear();
        }

        return;
    }

    if (underWay !== null) {
        // Does nothing when the answer is already in: that reload is then
        // asked for again once it finishes.
        underWay.dropped = true;
        underWay.cancel();
    }

    move(answeredMeanwhile, waiting);
    leaving = false;
    reloadSoon();
});

// Back and forward show a page without a request. By now the hooks of the
// page before it have left the screen, and those of the page shown are on it.
router.on('navigate', ({ detail: { type } }) => {
    if (ownRequests.size > 0) {
        return;
    }

    leaving = false;

    if (type === 'history' && onScreen.size > 0) {
        refreshFromHistory();
    } else {
        reloadSoon();
    }
});
