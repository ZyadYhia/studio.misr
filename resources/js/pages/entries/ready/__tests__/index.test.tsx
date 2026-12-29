import { act, fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import Ready from '@/pages/entries/ready/index';
import type {
    Filters,
    PrintStatusData,
    ReadyEntry,
} from '@/pages/entries/ready/types';

/*
 * The "ready for printing" list (T-012; PRD 02 D2-15, D2-18, D2-45, D2-51 –
 * D2-53, D2-56; design-system.md DS-38).
 */

type Flash = {
    printStatus?: App.DataTransferObjects.Output.PrintStatusChangedData;
    printStatuses?: App.DataTransferObjects.Output.PrintStatusesChangedData;
};

type VisitOptions = {
    onSuccess?: () => void;
    onFlash: (flash: Flash) => void;
    onError: (errors: Record<string, string>) => void;
    onHttpException: () => boolean | void;
    onNetworkError: () => boolean | void;
    onFinish: () => void;
};

const inertia = vi.hoisted(() => ({
    get: vi.fn(),
    put: vi.fn(),
    reload: vi.fn(),
}));
const useLiveReload = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => ({
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
}));

vi.mock('@/hooks/use-live-reload', () => ({
    useLiveReload,
    LIVE_UPDATE_HEADER: 'X-Live-Update',
}));
vi.mock('sonner', () => ({ toast }));
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router: inertia,
    usePage: () => ({ url: '/entries/ready', props: {} }),
}));

// jsdom has no ResizeObserver, which a checkbox inside a form uses.
vi.stubGlobal(
    'ResizeObserver',
    class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    },
);

/** The status of an entry whose photos are these: true is printed. */
function print(id: number, photos: boolean[], version = 1): PrintStatusData {
    const photosPrinted = photos.filter(Boolean).length;

    return {
        entryId: id,
        version,
        status: photosPrinted === photos.length ? 'printed' : 'not_printed',
        photosPrinted,
        photosExpected: photos.length,
        photos: photos.map((isPrinted, index) => ({
            id: id * 10 + index,
            fullNumber: `IMG_${id}00${index}`,
            status: isPrinted ? 'printed' : 'not_printed',
        })),
    };
}

/** Entries are entered one minute after another, in the order of their IDs. */
function entry(
    id: number,
    photos: boolean[] = [false],
    overrides: Partial<ReadyEntry> = {},
): ReadyEntry {
    return {
        id,
        name: `عميل ${id}`,
        info: null,
        enteredAt: 1_000 + id * 60,
        date: '2026-12-17',
        time: `12:0${id}`,
        isToday: true,
        isYesterday: false,
        isThisYear: true,
        print: print(id, photos),
        ...overrides,
    };
}

const TODAY: Filters = {
    day: '2026-12-17',
    today: '2026-12-17',
    yesterday: '2026-12-16',
    sort: 'oldest',
};

function show(entries: ReadyEntry[], filters: Partial<Filters> = {}) {
    const page = (list: ReadyEntry[], changed: Partial<Filters>) => (
        <Ready entries={list} filters={{ ...TODAY, ...changed }} />
    );
    const { rerender } = render(page(entries, filters));

    /** New data from the server. */
    return (list: ReadyEntry[], changed: Partial<Filters> = filters) =>
        rerender(page(list, changed));
}

const rows = () => screen.queryAllByTestId('ready-row');
const names = () => rows().map((row) => row.textContent?.match(/عميل \d/)?.[0]);
const statuses = () =>
    screen
        .queryAllByTestId('print-status-badge')
        .map(({ textContent }) => textContent);
const control = (index: number) =>
    within(rows()[index]).getByTestId('print-control');
const markAll = () => screen.getByTestId('mark-all');
const setAllBack = () => screen.queryByTestId('set-all-back');
const dialog = () => screen.queryByTestId('whole-list-dialog');
const confirm = () => fireEvent.click(screen.getByTestId('whole-list-confirm'));

/** The last change sent. */
function sent(): { url: string; data: unknown; options: VisitOptions } {
    const call = inertia.put.mock.lastCall;

    return {
        url: call?.[0] as string,
        data: call?.[1],
        options: call?.[2] as VisitOptions,
    };
}

function answer(flash: Flash): void {
    const { options } = sent();

    act(() => {
        options.onFlash(flash);
        options.onSuccess?.();
        options.onFinish();
    });
}

/** Presses the control of a row with one photo; the server saves it. */
function press(index: number, latest: PrintStatusData, saved = true): void {
    fireEvent.click(control(index));
    answer({ printStatus: { saved, latest } });
}

function changedAll(
    changed: { id: number; version: number }[],
    latest: PrintStatusData[] = [],
): void {
    answer({
        printStatuses: { changed, skipped: latest.length, latest },
    });
}

beforeEach(() => {
    showLanguage('ar');
    vi.clearAllMocks();
});

afterEach(() => {
    vi.useRealTimers();
});

describe('the list', () => {
    it('shows each entry with its numbers, info, time and status', () => {
        show([
            entry(1, [false], { info: 'KG2' }),
            entry(2, [true, false, false]),
        ]);

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
            'جاهز للطباعة',
        );
        expect(screen.getByTestId('ready-count')).toHaveTextContent(
            '2 لم تُطبع',
        );
        expect(rows()[0]).toHaveTextContent('IMG_1000');
        expect(rows()[0]).toHaveTextContent('KG2');
        expect(rows()[0]).toHaveTextContent('12:01');
        expect(rows()[1]).toHaveTextContent('بدون معلومات إضافية');
        expect(rows()[1]).toHaveTextContent('IMG_2002');
        expect(
            within(rows()[1]).getByTestId('partly-printed'),
        ).toHaveTextContent('طُبع 1 من 3');
        expect(statuses()).toEqual(['لم تُطبع', 'لم تُطبع']);
    });

    it('shows the day entered only when it is not the chosen one', () => {
        const yesterday = {
            date: '2026-12-16',
            isToday: false,
            isYesterday: true,
        };
        const reload = show([entry(1), entry(2, [false], yesterday)]);

        expect(within(rows()[0]).queryByTestId('ready-other-day')).toBeNull();
        expect(
            within(rows()[1]).getByTestId('ready-other-day'),
        ).toHaveTextContent('امبارح');

        reload([entry(2, [false], yesterday)], { day: '2026-12-16' });
        expect(screen.queryByTestId('ready-other-day')).toBeNull();
    });

    it('says so when the day has nothing ready', () => {
        show([]);

        expect(screen.getByTestId('ready-empty')).toHaveTextContent(
            'مفيش حاجة جاهزة للطباعة في اليوم ده.',
        );
        expect(screen.queryByRole('table')).toBeNull();
        expect(markAll()).toBeDisabled();
        expect(setAllBack()).toBeNull();
    });

    it('is shown in English', () => {
        showLanguage('en');
        show([entry(1)]);

        expect(screen.getByTestId('ready-count')).toHaveTextContent(
            '1 not printed',
        );
        fireEvent.click(markAll());
        expect(dialog()).toHaveTextContent('Mark 1 customer as printed?');
    });

    it('stays live', () => {
        show([]);

        expect(useLiveReload).toHaveBeenCalledWith(
            'entries',
            [
                '.entry.created',
                '.photo_number.added',
                '.print_status.changed',
                '.entry.updated',
            ],
            ['entries', 'filters'],
        );
    });
});

describe('the day and the sort', () => {
    const urls = () => inertia.get.mock.calls.map(([url]) => url as string);
    const newestFirst = () => {
        fireEvent.keyDown(screen.getByTestId('ready-sort'), {
            key: 'ArrowDown',
        });
        fireEvent.click(screen.getByRole('option', { name: 'الأحدث أولاً' }));
    };
    const typeDate = (value: string) => {
        fireEvent.change(screen.getByTestId('ready-date'), {
            target: { value },
        });
        act(() => {
            vi.advanceTimersByTime(300);
        });
    };

    it('switches to yesterday and back to today, keeping the sort', () => {
        const reload = show([], { sort: 'newest' });
        expect(screen.getByTestId('ready-today')).toHaveAttribute(
            'aria-pressed',
            'true',
        );

        fireEvent.click(screen.getByTestId('ready-yesterday'));
        reload([], { sort: 'newest', day: '2026-12-16' });
        const visit = inertia.get.mock.lastCall as [
            string,
            object,
            VisitOptions,
        ];
        act(() => visit[2].onFinish());
        fireEvent.click(screen.getByTestId('ready-today'));

        // Today has no day in the address (D2-56 d).
        expect(urls()).toEqual([
            '/entries/ready?day=2026-12-16&sort=newest',
            '/entries/ready?sort=newest',
        ]);
    });

    it('sorts and keeps the day, also one that is not answered yet', () => {
        show([]);
        fireEvent.click(screen.getByTestId('ready-yesterday'));
        newestFirst();

        expect(urls()).toEqual([
            '/entries/ready?day=2026-12-16',
            '/entries/ready?day=2026-12-16&sort=newest',
        ]);
    });

    it('goes back to today while another day is still loading', () => {
        show([]);
        fireEvent.click(screen.getByTestId('ready-today'));
        expect(inertia.get).not.toHaveBeenCalled();

        fireEvent.click(screen.getByTestId('ready-yesterday'));
        fireEvent.click(screen.getByTestId('ready-today'));
        expect(urls()).toEqual([
            '/entries/ready?day=2026-12-16',
            '/entries/ready',
        ]);
    });

    it('opens a typed date, but none after today', () => {
        vi.useFakeTimers();
        show([]);
        expect(screen.getByTestId('ready-date')).toHaveAttribute(
            'max',
            '2026-12-17',
        );

        typeDate('2026-12-18');
        typeDate('');
        expect(inertia.get).not.toHaveBeenCalled();
        fireEvent.blur(screen.getByTestId('ready-date'));
        expect(screen.getByTestId('ready-date')).toHaveValue('2026-12-17');

        typeDate('2026-12-01');
        expect(urls()).toEqual(['/entries/ready?day=2026-12-01']);
    });
});

describe('marking one entry', () => {
    it('keeps the row in its place until another day is chosen', () => {
        const reload = show([entry(1), entry(2), entry(3)]);

        press(1, print(2, [true], 2));
        // The save's own reload no longer has it.
        reload([entry(1), entry(3)]);

        expect(names()).toEqual(['عميل 1', 'عميل 2', 'عميل 3']);
        expect(statuses()[1]).toBe('تمت الطباعة');
        expect(rows()[1]).toHaveClass('opacity-65');
        expect(screen.getByTestId('ready-count')).toHaveTextContent(
            '2 لم تُطبع',
        );

        reload([entry(3), entry(1)], { sort: 'newest' });
        expect(names()).toEqual(['عميل 3', 'عميل 2', 'عميل 1']);

        reload([], { day: '2026-12-16' });
        reload([entry(1), entry(3)]);
        expect(names()).toEqual(['عميل 1', 'عميل 3']);
    });

    it('stays on screen when the live update comes before the answer', () => {
        const reload = show([entry(1), entry(2)]);

        fireEvent.click(control(0));
        // One at a time: a second save would cancel the first's answer.
        expect(control(1)).toBeDisabled();
        expect(markAll()).toBeDisabled();
        // Another day or order would cancel the answer too.
        expect(screen.getByTestId('ready-sort')).toBeDisabled();
        expect(screen.getByTestId('ready-yesterday')).toBeDisabled();
        expect(screen.getByTestId('ready-date')).toBeDisabled();
        reload([entry(2)]);
        expect(names()).toEqual(['عميل 1', 'عميل 2']);

        answer({ printStatus: { saved: true, latest: print(1, [true], 2) } });
        expect(statuses()).toEqual(['تمت الطباعة', 'لم تُطبع']);
        expect(control(1)).toBeEnabled();
    });

    it('can be set back from the list, with the version of the last save', () => {
        const reload = show([entry(1)]);
        press(0, print(1, [true], 2));
        reload([]);

        fireEvent.click(control(0));
        expect(sent().data).toEqual({ version: 2, printed: [] });
        answer({ printStatus: { saved: true, latest: print(1, [false], 3) } });

        const back = entry(1, [false], { print: print(1, [false], 3) });
        reload([back]);
        expect(statuses()).toEqual(['لم تُطبع']);

        // Printed on another screen next: it leaves at once (D2-52).
        reload([]);
        expect(rows()).toHaveLength(0);
    });

    it('leaves at once when it is printed on another screen', () => {
        const reload = show([entry(1), entry(2)]);
        reload([entry(2)]);

        expect(names()).toEqual(['عميل 2']);
    });

    it('is not kept when the save was refused', () => {
        const reload = show([entry(1)]);
        press(0, print(1, [true], 2), false);
        reload([]);

        expect(rows()).toHaveLength(0);
    });

    it('stays with its latest data when someone else changed it, and can then be set back', () => {
        const reload = show([entry(1)]);
        press(0, print(1, [true], 2));
        reload([]);

        press(0, print(1, [true], 4), false);
        expect(statuses()).toEqual(['تمت الطباعة']);

        fireEvent.click(control(0));
        expect(sent().data).toEqual({ version: 4, printed: [] });
    });

    it('asks which photos were printed only for several photos', () => {
        const reload = show([entry(1), entry(2, [false, false, false])]);

        fireEvent.click(control(1));
        expect(inertia.put).not.toHaveBeenCalled();
        const photos = screen.getAllByRole('checkbox');
        fireEvent.click(photos[1]);
        fireEvent.click(photos[2]);
        fireEvent.click(screen.getByTestId('printed-photos-save'));
        expect(sent().data).toEqual({ version: 1, printed: [20] });

        const partly = print(2, [true, false, false], 2);
        answer({ printStatus: { saved: true, latest: partly } });
        reload([entry(1), entry(2, [], { print: partly })]);

        expect(screen.queryByTestId('printed-photos-dialog')).toBeNull();
        expect(
            within(rows()[1]).getByTestId('partly-printed'),
        ).toHaveTextContent('طُبع 1 من 3');
    });
});

describe('changing the whole list', () => {
    it('marks the rows shown, after confirming', () => {
        const reload = show([entry(1), entry(2, [true, false])]);
        expect(setAllBack()).toBeNull();

        fireEvent.click(markAll());
        expect(dialog()).toHaveTextContent('تعليم عميلين «تمت الطباعة»؟');
        expect(inertia.put).not.toHaveBeenCalled();

        confirm();
        expect(sent().url).toBe('/entries/print-status');
        expect(sent().data).toEqual({
            status: 'printed',
            entries: [
                { id: 1, version: 1 },
                { id: 2, version: 1 },
            ],
        });

        changedAll([
            { id: 1, version: 2 },
            { id: 2, version: 2 },
        ]);
        reload([]);

        expect(dialog()).toBeNull();
        expect(statuses()).toEqual(['تمت الطباعة', 'تمت الطباعة']);
        expect(toast.success).toHaveBeenCalledExactlyOnceWith(
            'تم تعليم عميلين «تمت الطباعة»',
        );
        expect(markAll()).toBeDisabled();
    });

    it('sets back only the photos this user marked here', () => {
        const partly = entry(2, [true, false]);
        const reload = show([entry(1), partly, entry(3, [true, false])]);

        press(0, print(1, [true], 2));
        // All of the second one's photos, one of them printed before.
        fireEvent.click(control(1));
        fireEvent.click(screen.getByTestId('printed-photos-save'));
        answer({
            printStatus: { saved: true, latest: print(2, [true, true], 2) },
        });
        reload([entry(3, [true, false])]);

        fireEvent.click(setAllBack() as HTMLElement);
        expect(dialog()).toHaveTextContent('رجوع عميلين لـ «لم تُطبع»؟');
        confirm();
        expect(sent().data).toEqual({
            status: 'not_printed',
            entries: [
                { id: 1, version: 2, photo_numbers: [10] },
                { id: 2, version: 2, photo_numbers: [21] },
            ],
        });

        // The page's new data comes just before what was changed.
        reload([
            entry(1, [], { print: print(1, [false], 3) }),
            entry(2, [], { print: print(2, [true, false], 3) }),
            entry(3, [true, false]),
        ]);
        changedAll([
            { id: 1, version: 3 },
            { id: 2, version: 3 },
        ]);
        expect(statuses()).toEqual(['لم تُطبع', 'لم تُطبع', 'لم تُطبع']);
        expect(
            within(rows()[1]).getByTestId('partly-printed'),
        ).toHaveTextContent('طُبع 1 من 2');
        expect(toast.success).toHaveBeenCalledExactlyOnceWith(
            'تم رجوع عميلين لـ «لم تُطبع»',
        );
        expect(setAllBack()).toBeNull();
    });

    it('changes nothing when cancelled', () => {
        show([entry(1)]);
        fireEvent.click(markAll());
        fireEvent.click(screen.getByTestId('whole-list-cancel'));

        expect(dialog()).toBeNull();
        expect(inertia.put).not.toHaveBeenCalled();
    });

    it('says how many were skipped, and gives a skipped row its latest data', () => {
        const reload = show([entry(1), entry(2)]);
        press(0, print(1, [true], 2));
        press(1, print(2, [true], 2));
        reload([]);

        fireEvent.click(setAllBack() as HTMLElement);
        confirm();
        changedAll([{ id: 1, version: 3 }], [print(2, [true], 5)]);

        expect(toast.success).toHaveBeenCalledExactlyOnceWith(
            'تم رجوع عميل واحد لـ «لم تُطبع». عميل واحد اتغيّر من مستخدم تاني، فما اتغيّرش هنا.',
        );
        expect(statuses()).toEqual(['تمت الطباعة']);
        fireEvent.click(control(0));
        expect(sent().data).toEqual({ version: 5, printed: [] });
    });

    it('warns when everyone was skipped', () => {
        show([entry(1), entry(2)]);
        fireEvent.click(markAll());
        confirm();
        changedAll([], [print(1, [true], 2), print(2, [true], 2)]);

        expect(toast.success).not.toHaveBeenCalled();
        expect(toast.warning).toHaveBeenCalledExactlyOnceWith(
            'عميلين اتغيّروا من مستخدم تاني، فما اتغيّرش حاجة هنا.',
        );
        expect(dialog()).toBeNull();
    });

    it('follows the list while it asks, and closes when nobody is left', () => {
        const reload = show([entry(1), entry(2), entry(3)]);
        fireEvent.click(markAll());
        expect(dialog()).toHaveTextContent('3 عملاء');

        reload([entry(2)]);
        expect(dialog()).toHaveTextContent('تعليم عميل واحد «تمت الطباعة»؟');
        confirm();
        expect(sent().data).toMatchObject({ entries: [{ id: 2 }] });
        act(() => sent().options.onFinish());

        reload([]);
        expect(dialog()).toBeNull();
    });

    it.each(['onHttpException', 'onNetworkError', 'onError'] as const)(
        'stays open with an alert when the save fails (%s)',
        (event) => {
            show([entry(1)]);
            fireEvent.click(markAll());
            confirm();
            expect(screen.getByTestId('whole-list-confirm')).toBeDisabled();

            act(() => {
                sent().options[event]({});
                sent().options.onFinish();
            });

            expect(screen.getByTestId('save-failed')).toHaveTextContent(
                'البيانات متحفظتش، حاول تاني',
            );
            expect(statuses()).toEqual(['لم تُطبع']);

            confirm();
            expect(inertia.put).toHaveBeenCalledTimes(2);
            expect(screen.queryByTestId('save-failed')).toBeNull();
        },
    );
});

describe('midnight', () => {
    it('asks for the new day, and rows marked on the old one leave', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-12-17T21:58:30Z'));
        const reload = show([entry(1)]);
        press(0, print(1, [true], 2));
        reload([]);
        expect(rows()).toHaveLength(1);

        act(() => {
            vi.advanceTimersByTime(180_000);
        });
        expect(inertia.reload).toHaveBeenCalledWith(
            expect.objectContaining({ only: ['entries', 'filters'] }),
        );

        const newDay = { today: '2026-12-18', yesterday: '2026-12-17' };
        reload([], { ...newDay, day: '2026-12-18' });
        expect(rows()).toHaveLength(0);
    });

    it('leaves an entry of the old day off the new one when its photo dialog is saved late', () => {
        const reload = show([entry(1, [false, false])]);
        fireEvent.click(control(0));
        reload([], {
            day: '2026-12-18',
            today: '2026-12-18',
            yesterday: '2026-12-17',
        });

        fireEvent.click(screen.getByTestId('printed-photos-save'));
        expect(rows()).toHaveLength(0);
        answer({
            printStatus: { saved: true, latest: print(1, [true, true], 2) },
        });
        expect(rows()).toHaveLength(0);
    });

    it('stays on another day, with its rows', () => {
        const reload = show([entry(1)], { day: '2026-12-10' });
        press(0, print(1, [true], 2));

        reload([], {
            day: '2026-12-10',
            today: '2026-12-18',
            yesterday: '2026-12-17',
        });
        expect(statuses()).toEqual(['تمت الطباعة']);
    });
});
