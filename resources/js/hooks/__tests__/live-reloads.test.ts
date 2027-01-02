import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as LiveReloads from '../live-reloads';

/*
 * The order of live reloads (TDR-018, T-050) and the fresh data after Back or
 * Forward (T-051), on a stand-in for Inertia's router that answers when the
 * test says so.
 */

type Visit = {
    id: string;
    headers: Record<string, string>;
    cancelled: boolean;
    interrupted: boolean;
};
type ReloadOptions = {
    only: string[];
    async: boolean;
    headers: Record<string, string>;
    onCancelToken: (token: { cancel: () => void }) => void;
    onSuccess: () => void;
    onFinish: (visit: Visit) => void;
};

const inertia = vi.hoisted(() => ({
    reload: vi.fn(),
    visit: vi.fn(),
    on: vi.fn(),
    useEcho: vi.fn(),
}));

vi.hoisted(() => vi.stubEnv('VITE_REVERB_APP_KEY', 'test-key'));
vi.mock('@inertiajs/react', () => ({
    router: {
        reload: inertia.reload,
        visit: inertia.visit,
        on: inertia.on,
    },
}));
vi.mock('@laravel/echo-react', () => ({ useEcho: inertia.useEcho }));

let live: typeof LiveReloads;
let listeners: Record<string, (event: { detail: unknown }) => void>;
let reloads: FakeReload[];

class FakeReload {
    readonly cancel = vi.fn(() => this.end({ cancelled: true }));
    private ended = false;

    constructor(readonly options: ReloadOptions) {
        options.onCancelToken({ cancel: this.cancel });
    }

    succeed(): void {
        this.options.onSuccess();
        this.end();
    }

    end(state: Partial<Visit> = {}): void {
        if (!this.ended) {
            this.ended = true;
            this.options.onFinish(visit(state));
        }
    }
}

function visit(state: Partial<Visit> = {}): Visit {
    return {
        id: 'own',
        headers: {},
        cancelled: false,
        interrupted: false,
        ...state,
    };
}

function ownStarts(id = 'own'): void {
    listeners.start({ detail: { visit: visit({ id }) } });
}

function ownEnds(state: Partial<Visit> = {}): void {
    listeners.finish({ detail: { visit: visit(state) } });
}

/** What was asked for goes out at the end of the tick. */
async function settle(): Promise<void> {
    await Promise.resolve();
}

const asked = (): string[][] => reloads.map(({ options }) => options.only);

beforeEach(async () => {
    vi.resetModules();
    listeners = {};
    reloads = [];
    inertia.useEcho.mockReset();
    inertia.reload.mockReset();
    inertia.visit.mockReset();
    inertia.reload.mockImplementation((options: ReloadOptions) => {
        reloads.push(new FakeReload(options));
    });
    inertia.on.mockImplementation(
        (type: string, listener: (event: { detail: unknown }) => void) => {
            listeners[type] = listener;

            return () => {};
        },
    );
    live = await import('../live-reloads');
});

afterEach(() => {
    vi.useRealTimers();
});

const entries = { only: ['entries', 'total'] };
const prefixes = { only: ['prefixes'] };

describe('one live reload at a time', () => {
    it('reloads at once, async and marked as a live update', async () => {
        live.askForReload(entries);
        await settle();

        expect(inertia.reload).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                only: ['entries', 'total'],
                async: true,
                headers: { 'X-Live-Update': '1' },
            }),
        );
    });

    it('sends what is asked for on the same event together, each prop once', async () => {
        live.askForReload(entries);
        live.askForReload({ only: ['total', 'photoNumbersToday'] });
        await settle();

        expect(asked()).toEqual([['entries', 'total', 'photoNumbersToday']]);
    });

    it.each([
        ['worked', (reload: FakeReload) => reload.succeed()],
        ['failed', (reload: FakeReload) => reload.end()],
    ])(
        'one more reload brings everything that came meanwhile, when the first %s',
        async (_how, finish) => {
            live.askForReload(entries);
            await settle();
            live.askForReload(entries);
            await settle();
            live.askForReload(prefixes);
            live.askForReload(entries);
            await settle();
            expect(reloads).toHaveLength(1);

            finish(reloads[0]);
            await settle();
            expect(asked()).toEqual([
                ['entries', 'total'],
                ['entries', 'total', 'prefixes'],
            ]);

            reloads[1].succeed();
            await settle();
            expect(reloads).toHaveLength(2);
        },
    );
});

describe("the user's own requests", () => {
    it('are never cancelled, and drop the reload under way when they finish', async () => {
        live.askForReload(entries);
        await settle();
        ownStarts();
        await settle();
        expect(reloads[0].cancel).not.toHaveBeenCalled();

        live.askForReload(prefixes);
        ownEnds();
        expect(reloads[0].cancel).toHaveBeenCalledOnce();
        await settle();
        expect(asked().slice(1)).toEqual([['prefixes', 'entries', 'total']]);
    });

    it('ask again when the answer was already in and could not be dropped', async () => {
        const onSuccess = vi.fn();
        live.askForReload({ ...entries, onSuccess });
        await settle();
        reloads[0].cancel.mockImplementation(() => {});
        ownStarts();
        ownEnds();
        await settle();
        expect(reloads).toHaveLength(1);

        reloads[0].succeed();
        await settle();
        expect(reloads).toHaveLength(2);
        expect(onSuccess).not.toHaveBeenCalled();

        reloads[1].succeed();
        expect(onSuccess).toHaveBeenCalledOnce();
    });

    it('ask again for a reload that finished while they were under way', async () => {
        ownStarts();
        live.askForReload(entries);
        await settle();
        reloads[0].succeed();
        await settle();
        expect(reloads).toHaveLength(1);

        ownEnds();
        await settle();
        expect(asked()).toEqual([
            ['entries', 'total'],
            ['entries', 'total'],
        ]);
    });

    it('do not ask again for a reload that finished before they started', async () => {
        live.askForReload(entries);
        await settle();
        reloads[0].succeed();
        ownStarts();
        ownEnds();
        await settle();

        expect(reloads).toHaveLength(1);
    });

    it.each([{ cancelled: true }, { interrupted: true }])(
        'drop nothing when they ended without an answer (%o)',
        async (state) => {
            ownStarts();
            live.askForReload(entries);
            await settle();
            ownEnds(state);
            await settle();
            expect(reloads[0].cancel).not.toHaveBeenCalled();

            reloads[0].succeed();
            await settle();
            expect(reloads).toHaveLength(1);
        },
    );

    it('a live reload is not one of them', async () => {
        live.askForReload(entries);
        await settle();
        const own = { headers: { 'X-Live-Update': '1' } };
        listeners.start({ detail: { visit: visit(own) } });
        ownEnds(own);

        expect(reloads[0].cancel).not.toHaveBeenCalled();
    });
});

describe('leaving the page', () => {
    const notice = { only: ['backupNotice'] };

    it('asks again only for what is still on screen', async () => {
        live.askForReload(entries);
        live.askForReload(notice);
        await settle();
        ownStarts();
        live.askForReload(prefixes);

        // Inertia cancels the old page's reload, then shows the new page.
        reloads[0].cancel();
        await settle();
        expect(reloads).toHaveLength(1);
        live.forgetReload(entries);
        live.forgetReload(prefixes);
        listeners.navigate({ detail: {} });
        await settle();
        expect(reloads).toHaveLength(1);

        ownEnds();
        await settle();
        expect(asked().slice(1)).toEqual([['backupNotice']]);
    });

    it('asks for nothing when nothing is left on screen', async () => {
        ownStarts();
        live.askForReload(entries);
        await settle();
        reloads[0].succeed();
        live.askForReload(prefixes);
        live.forgetReload(entries);
        live.forgetReload(prefixes);
        ownEnds();
        await settle();

        expect(reloads).toHaveLength(1);
    });
});

describe('back and forward', () => {
    const notice = { only: ['backupNotice'] };
    const show = (type: string) => listeners.navigate({ detail: { type } });

    it("ask once for everything on screen, as the user's own request", async () => {
        live.keepLive(entries);
        live.keepLive({ only: ['total', 'photoNumbersToday'] });
        show('history');
        await settle();

        // No marker and no `async`: the user's next request cancels it.
        expect(inertia.visit).toHaveBeenCalledExactlyOnceWith(
            window.location.href,
            {
                only: ['entries', 'total', 'photoNumbersToday'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                showProgress: false,
                onSuccess: expect.any(Function) as () => void,
            },
        );
        expect(reloads).toHaveLength(0);
    });

    it.each(['initial', 'visit'])(
        'are the only ones: a page opened another way asks for nothing (%s)',
        async (type) => {
            live.keepLive(entries);
            show(type);
            await settle();

            expect(inertia.visit).not.toHaveBeenCalled();
            expect(reloads).toHaveLength(0);
        },
    );

    it('ask for nothing when nothing on screen is live', async () => {
        live.keepLive(entries);
        live.forgetReload(entries);
        show('history');
        await settle();

        expect(inertia.visit).not.toHaveBeenCalled();
    });

    it('never cancel a request the user already has under way', () => {
        live.keepLive(entries);
        ownStarts();
        show('history');

        expect(inertia.visit).not.toHaveBeenCalled();
    });

    it('drop a live reload under way when they are answered, and ask for it again', async () => {
        live.keepLive(entries);
        show('history');
        ownStarts();
        live.askForReload(entries);
        await settle();
        expect(reloads).toHaveLength(1);

        ownEnds();
        expect(reloads[0].cancel).toHaveBeenCalledOnce();
        await settle();
        expect(asked()).toEqual([
            ['entries', 'total'],
            ['entries', 'total'],
        ]);
    });

    it.each([
        ['are not followed by another reload', 'worked', []],
        ['leave it to another reload', 'failed', [['backupNotice']]],
    ])(
        'bring what was waiting, and %s when they %s',
        async (_then, how, askedAfter) => {
            live.keepLive(notice);
            live.askForReload(notice);
            await settle();
            // Inertia cancels the old page's reload, then shows the copy.
            reloads[0].cancel();
            await settle();
            show('history');
            ownStarts();
            await settle();
            expect(reloads).toHaveLength(1);

            if (how === 'worked') {
                inertia.visit.mock.lastCall?.[1].onSuccess();
            }

            ownEnds();
            await settle();
            expect(asked().slice(1)).toEqual(askedAfter);
        },
    );
});

describe('the hooks', () => {
    it('are asked for after back or forward while they are on screen', async () => {
        const { useLiveReload } = await import('../use-live-reload');
        const { useNewDayReload } = await import('../use-new-day-reload');
        const { unmount } = renderHook(() => {
            useLiveReload('entries', ['.entry.created'], ['entries']);
            useNewDayReload(['photoNumbersToday']);
        });
        listeners.navigate({ detail: { type: 'history' } });
        expect(inertia.visit).toHaveBeenCalledExactlyOnceWith(
            window.location.href,
            expect.objectContaining({ only: ['entries', 'photoNumbersToday'] }),
        );

        unmount();
        listeners.navigate({ detail: { type: 'history' } });
        expect(inertia.visit).toHaveBeenCalledOnce();
    });

    it('the two of the edit screen reload together on one event', async () => {
        const { useLiveReload } = await import('../use-live-reload');
        renderHook(() => {
            useLiveReload('entries', ['.entry.updated'], ['entry'], 0, 7);
            useLiveReload('entries', ['.entry.updated'], ['photoNumbersToday']);
        });

        for (const [, , onEvent] of inertia.useEcho.mock.calls) {
            (onEvent as (event: { ids: number[] }) => void)({ ids: [7] });
        }

        await settle();
        expect(asked()).toEqual([['entry', 'photoNumbersToday']]);
    });

    it('forget what they asked for when they leave the screen', async () => {
        const { useLiveReload } = await import('../use-live-reload');
        const { unmount } = renderHook(() =>
            useLiveReload('entries', ['.entry.created'], ['entries']),
        );
        const onEvent = inertia.useEcho.mock.calls[0][2] as () => void;
        onEvent();
        unmount();
        await settle();

        expect(reloads).toHaveLength(0);
    });

    it('the new day waits for the reload under way, and is tried again after a failure', async () => {
        vi.useFakeTimers();
        // 23:59:30 in Cairo (UTC+2 in winter).
        vi.setSystemTime(new Date('2026-12-25T21:59:30Z'));
        const { useNewDayReload } = await import('../use-new-day-reload');
        renderHook(() => useNewDayReload(['photoNumbersToday']));
        live.askForReload(entries);
        await settle();

        await vi.advanceTimersByTimeAsync(2 * 60_000);
        expect(reloads).toHaveLength(1);
        reloads[0].succeed();
        await settle();
        expect(asked()).toEqual([['entries', 'total'], ['photoNumbersToday']]);

        reloads[1].end();
        await vi.advanceTimersByTimeAsync(60_000);
        expect(reloads).toHaveLength(3);

        reloads[2].succeed();
        await vi.advanceTimersByTimeAsync(5 * 60_000);
        expect(reloads).toHaveLength(3);
    });
});
