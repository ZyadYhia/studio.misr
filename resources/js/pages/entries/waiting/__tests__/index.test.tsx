import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import Waiting from '@/pages/entries/waiting/index';
import type { Filters, WaitingEntry } from '@/pages/entries/waiting/types';

/*
 * The "waiting for photo number" list and its add dialog (T-011; PRD 02
 * D2-1 – D2-3, D2-12 – D2-16, D2-39, D2-45, D2-49, D2-50, D2-54).
 */

type VisitOptions = {
    onSuccess?: () => void;
    onError?: (errors: Record<string, string>) => void;
    onFlash?: (flash: { waitingEntry?: WaitingEntry }) => void;
    onHttpException?: () => boolean | void;
    onNetworkError?: () => boolean | void;
    onFinish?: () => void;
};

const inertia = vi.hoisted(() => ({
    get: vi.fn(),
    post: vi.fn(),
    reload: vi.fn(),
}));

const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({
    useLiveReload,
    LIVE_UPDATE_HEADER: 'X-Live-Update',
}));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Link: ({ children, ...props }: { children: ReactNode; href: string }) => (
        <a {...props}>{children}</a>
    ),
    setLayoutProps: vi.fn(),
    router: inertia,
    usePage: () => ({ url: '/entries/waiting?sort=oldest', props: {} }),
}));

const prefixes = [
    { id: 1, value: 'IMG_', isDefault: true },
    { id: 2, value: 'DSC_', isDefault: false },
];

function entry(overrides: Partial<WaitingEntry> = {}): WaitingEntry {
    return {
        id: 1,
        name: 'يوسف أحمد عبد الرحمن',
        info: 'الصف الثالث الثانوي',
        date: '2026-12-17',
        time: '12:04',
        isToday: true,
        isYesterday: false,
        isThisYear: true,
        mobileEnding: '4821',
        photosExpected: 1,
        photoNumbers: [],
        edit: null,
        ...overrides,
    };
}

const several = entry({
    id: 2,
    name: 'مريم خالد',
    photosExpected: 3,
    photoNumbers: ['IMG_0479'],
});

function page({
    entries = [entry()],
    filters = {},
    today = [],
    withPrefixes = prefixes,
    canSeeMobile = true,
}: {
    entries?: WaitingEntry[];
    filters?: Partial<Filters>;
    today?: string[];
    withPrefixes?: typeof prefixes;
    canSeeMobile?: boolean;
} = {}) {
    return (
        <Waiting
            entries={entries}
            total={8}
            filters={{ search: null, sort: 'newest', ...filters }}
            canSeeMobile={canSeeMobile}
            prefixes={withPrefixes}
            photoNumbersToday={today}
        />
    );
}

function openDialog(props: Parameters<typeof page>[0] = {}) {
    const view = render(page(props));

    fireEvent.click(screen.getAllByTestId('waiting-add')[0]);

    return view;
}

const dialog = () => screen.getByTestId('add-numbers-dialog');
const numbers = () => screen.getAllByTestId('photo-number-number');

function type(element: HTMLElement, value: string): void {
    fireEvent.change(element, { target: { value } });
}

/** The last save request. */
function lastSave(): { url: string; data: unknown; options: VisitOptions } {
    const call = inertia.post.mock.calls.at(-1);

    expect(call).toBeDefined();

    return {
        url: call?.[0] as string,
        data: call?.[1],
        options: call?.[2] as VisitOptions,
    };
}

beforeEach(() => {
    showLanguage('ar');
    vi.clearAllMocks();
});

afterEach(() => {
    vi.useRealTimers();
});

describe('the waiting list', () => {
    it('shows the total and each entry with its info, time, mobile and progress', () => {
        render(page({ entries: [entry(), several] }));

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
            'في انتظار رقم الصورة',
        );
        expect(screen.getByTestId('waiting-total')).toHaveTextContent(
            '8 في الانتظار',
        );

        const [first, second] = screen.getAllByTestId('waiting-row');
        expect(first).toHaveTextContent('يوسف أحمد عبد الرحمن');
        expect(first).toHaveTextContent('الصف الثالث الثانوي');
        expect(first).toHaveTextContent('12:04');
        expect(first).toHaveTextContent('النهاردة');
        expect(within(first).getByTestId('waiting-mobile')).toHaveTextContent(
            '•••• 4821',
        );
        expect(within(first).getByTestId('waiting-progress')).toHaveTextContent(
            '0 من 1',
        );
        expect(
            within(second).getByTestId('waiting-progress'),
        ).toHaveTextContent('1 من 3');
    });

    it('says so without extra info or a mobile', () => {
        render(page({ entries: [entry({ info: null, mobileEnding: null })] }));

        const row = screen.getByTestId('waiting-row');
        expect(row).toHaveTextContent('بدون معلومات إضافية');
        expect(within(row).getByTestId('waiting-mobile')).toHaveTextContent(
            '—',
        );
    });

    it('writes the day in the language on screen, with an earlier year', () => {
        const past = { isToday: false, isYesterday: false };
        render(
            page({
                entries: [
                    entry({ id: 1, isToday: false, isYesterday: true }),
                    entry({ id: 2, ...past, date: '2026-12-15' }),
                    entry({
                        id: 3,
                        ...past,
                        date: '2025-12-15',
                        isThisYear: false,
                    }),
                ],
            }),
        );

        const rows = screen.getAllByTestId('waiting-row');
        expect(rows[0]).toHaveTextContent('امبارح');
        expect(within(rows[1]).getByText('الثلاثاء 15 ديسمبر')).toBeVisible();
        expect(
            within(rows[2]).getByText('الاثنين 15 ديسمبر 2025'),
        ).toBeVisible();

        act(() => showLanguage('en'));
        expect(rows[0]).toHaveTextContent('Yesterday');
        expect(within(rows[1]).getByText('Tue 15 Dec')).toBeVisible();
        expect(within(rows[2]).getByText('Mon 15 Dec 2025')).toBeVisible();
    });

    it('tells a search with no result from nobody waiting', () => {
        const { rerender } = render(
            page({ entries: [], filters: { search: 'نادر' } }),
        );
        expect(screen.getByTestId('waiting-empty')).toHaveTextContent(
            'مفيش نتائج',
        );

        rerender(page({ entries: [] }));
        expect(screen.getByTestId('waiting-empty')).toHaveTextContent(
            'مفيش حد في انتظار رقم الصورة',
        );
    });

    it('searches once typing stops and keeps the sort', () => {
        vi.useFakeTimers();
        render(page({ filters: { sort: 'oldest' } }));

        type(screen.getByTestId('waiting-search'), '48');
        type(screen.getByTestId('waiting-search'), ' 4821 ');
        expect(inertia.get).not.toHaveBeenCalled();
        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(inertia.get).toHaveBeenCalledTimes(1);
        expect(inertia.get.mock.calls[0][0]).toBe(
            '/entries/waiting?search=4821&sort=oldest',
        );
    });

    it('sorts and keeps the search', () => {
        render(page({ filters: { search: 'علي' } }));

        fireEvent.keyDown(screen.getByTestId('waiting-sort'), {
            key: 'ArrowDown',
        });
        fireEvent.click(screen.getByRole('option', { name: 'الأقدم أولاً' }));

        const url = new URL(
            inertia.get.mock.calls[0][0] as string,
            'https://studio.test',
        );
        expect(url.searchParams.get('search')).toBe('علي');
        expect(url.searchParams.get('sort')).toBe('oldest');
    });

    it('keeps a sort that is not answered yet when a search is typed', () => {
        vi.useFakeTimers();
        render(page());

        fireEvent.keyDown(screen.getByTestId('waiting-sort'), {
            key: 'ArrowDown',
        });
        fireEvent.click(screen.getByRole('option', { name: 'الأقدم أولاً' }));
        type(screen.getByTestId('waiting-search'), '4821');
        act(() => {
            vi.advanceTimersByTime(300);
        });

        const urls = inertia.get.mock.calls.map(([url]) => url as string);
        expect(urls).toEqual([
            '/entries/waiting?sort=oldest',
            '/entries/waiting?search=4821&sort=oldest',
        ]);

        // The replaced request ends first; the newest choice still counts.
        const visits = inertia.get.mock.calls.map(
            ([, , options]) => options as VisitOptions,
        );
        visits[0].onFinish?.();
        type(screen.getByTestId('waiting-search'), '48');
        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(inertia.get.mock.calls[2][0]).toBe(
            '/entries/waiting?search=48&sort=oldest',
        );
    });

    it('goes back to what the page shows once a request ended', () => {
        render(page());
        const choose = (name: string) => {
            fireEvent.keyDown(screen.getByTestId('waiting-sort'), {
                key: 'ArrowDown',
            });
            fireEvent.click(screen.getByRole('option', { name }));
        };

        choose('الأقدم أولاً');
        // It failed: the page still shows newest first.
        (inertia.get.mock.calls[0][2] as VisitOptions).onFinish?.();
        vi.useFakeTimers();
        type(screen.getByTestId('waiting-search'), '4821');
        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(inertia.get.mock.calls[1][0]).toBe(
            '/entries/waiting?search=4821',
        );
    });

    it('stays live', () => {
        render(page());

        expect(useLiveReload).toHaveBeenCalledWith(
            'entries',
            ['.entry.created', '.photo_number.added', '.entry.updated'],
            ['entries', 'total', 'photoNumbersToday'],
        );
        expect(useLiveReload).toHaveBeenCalledWith(
            'settings',
            ['.prefixes.changed'],
            ['prefixes'],
        );
    });
});

describe('without "See customer mobile" (D2-54 g)', () => {
    const hidden = { canSeeMobile: false };
    const row = entry({ mobileEnding: null });

    it('has no mobile column, not even an empty one', () => {
        render(page({ ...hidden, entries: [row] }));

        expect(screen.queryByText('الموبايل')).toBeNull();
        expect(screen.queryByTestId('waiting-mobile')).toBeNull();
        expect(screen.getByTestId('waiting-row')).not.toHaveTextContent('—');
        expect(screen.getAllByRole('columnheader')).toHaveLength(4);
    });

    it('asks for the name only, in both languages', () => {
        render(page({ ...hidden, entries: [], filters: { search: '3306' } }));

        expect(screen.getByLabelText('بحث بالاسم')).toHaveAttribute(
            'placeholder',
            'اكتب الاسم',
        );
        expect(screen.getByText('جرّب اسم تاني.')).toBeVisible();

        act(() => showLanguage('en'));
        expect(screen.getByLabelText('Find by name')).toHaveAttribute(
            'placeholder',
            'Type the name',
        );
        expect(screen.getByText('Try another name.')).toBeVisible();
    });

    it('still says when nobody is waiting', () => {
        render(page({ ...hidden, entries: [] }));

        expect(
            screen.getByText('أي عميل جديد هيظهر هنا على طول.'),
        ).toBeVisible();
    });

    it('shows no mobile in the add dialog', () => {
        openDialog({ ...hidden, entries: [row] });

        expect(dialog()).toHaveTextContent('12:04');
        expect(dialog()).not.toHaveTextContent('—');
    });
});

describe('with "See customer mobile"', () => {
    it('searches by the mobile too, and shows it in the add dialog', () => {
        openDialog();

        expect(screen.getByLabelText('بحث بالاسم أو الموبايل')).toHaveAttribute(
            'placeholder',
            'اكتب الاسم أو آخر أرقام الموبايل',
        );
        expect(dialog()).toHaveTextContent('•••• 4821');
    });

    it('suggests the mobile digits when a search finds nobody', () => {
        render(page({ entries: [], filters: { search: 'نادر' } }));

        expect(
            screen.getByText('جرّب اسم تاني أو آخر 4 أرقام من الموبايل.'),
        ).toBeVisible();
    });
});

describe('the add dialog', () => {
    it('opens on the default prefix with nothing to save yet', () => {
        openDialog();

        expect(dialog()).toHaveTextContent('إضافة رقم الصورة');
        expect(dialog()).toHaveTextContent('يوسف أحمد عبد الرحمن');
        expect(screen.getByTestId('photo-number-prefix')).toHaveTextContent(
            'IMG_',
        );
        expect(screen.queryByTestId('added-numbers')).toBeNull();
        expect(screen.getByTestId('add-save')).toBeDisabled();
    });

    it('saves the number as typed, then closes', () => {
        openDialog();

        type(numbers()[0], '0045');
        fireEvent.click(screen.getByTestId('add-save'));

        const { url, data, options } = lastSave();
        expect(url).toBe('/entries/1/photo-numbers');
        expect(data).toEqual({
            photo_numbers: [{ prefix: 'IMG_', number: '0045' }],
        });
        expect(screen.getByTestId('add-save')).toBeDisabled();
        expect(screen.getByTestId('add-cancel')).toBeDisabled();

        act(() => options.onSuccess?.());
        expect(screen.queryByTestId('add-numbers-dialog')).toBeNull();
    });

    it('has a field per missing number and sends only the typed ones', () => {
        openDialog({ entries: [several] });

        expect(screen.getByTestId('added-numbers')).toHaveTextContent(
            'IMG_0479',
        );
        expect(screen.getByLabelText('رقم الصورة 2')).toBe(numbers()[0]);
        expect(screen.getByLabelText('رقم الصورة 3')).toBe(numbers()[1]);

        type(numbers()[1], '0481');
        fireEvent.click(screen.getByTestId('add-save'));
        expect(lastSave().data).toEqual({
            photo_numbers: [{ prefix: 'IMG_', number: '0481' }],
        });

        // The server's message goes to the field it was typed in.
        act(() => {
            lastSave().options.onError?.({
                'photo_numbers.0.prefix': 'اختار البادئة',
            });
            lastSave().options.onFinish?.();
        });
        const slots = screen.getAllByTestId('photo-number-slot');
        expect(slots[0]).not.toHaveTextContent('اختار البادئة');
        expect(slots[1]).toHaveTextContent('اختار البادئة');
    });

    it('asks for a prefix when there is no default', () => {
        openDialog({ withPrefixes: [{ ...prefixes[1] }] });

        type(numbers()[0], '0482');
        expect(dialog()).toHaveTextContent('اختار البادئة');
        fireEvent.click(screen.getByTestId('add-save'));
        expect(inertia.post).not.toHaveBeenCalled();
    });

    it('refuses Arabic digits as they are typed', () => {
        openDialog();

        type(numbers()[0], '٠٤٨٢');
        expect(dialog()).toHaveTextContent('اكتب الأرقام بالإنجليزي (0–9)');
        fireEvent.click(screen.getByTestId('add-save'));
        expect(inertia.post).not.toHaveBeenCalled();
    });

    it('warns about a number used today or typed twice, and still saves', () => {
        openDialog({ entries: [several], today: ['IMG_0482'] });

        type(numbers()[0], '0482');
        expect(screen.getByTestId('duplicate-warning')).toHaveTextContent(
            'الرقم IMG_0482 اتستخدم النهاردة قبل كده',
        );
        type(numbers()[0], '0500');
        expect(screen.queryByTestId('duplicate-warning')).toBeNull();
        type(numbers()[1], '0500');
        expect(screen.getAllByTestId('duplicate-warning')).toHaveLength(2);

        fireEvent.click(screen.getByTestId('add-save'));
        expect(inertia.post).toHaveBeenCalledTimes(1);
    });

    it('shows the latest numbers when someone else added some, without losing the rest', () => {
        openDialog({ entries: [several] });
        type(numbers()[0], '0480');
        type(numbers()[1], '0481');
        fireEvent.click(screen.getByTestId('add-save'));

        act(() => {
            const { options } = lastSave();
            options.onFlash?.({
                waitingEntry: {
                    ...several,
                    photoNumbers: ['IMG_0479', 'IMG_0480'],
                },
            });
            options.onError?.({ photo_numbers: 'حد تاني ضاف أرقام' });
            options.onFinish?.();
        });

        expect(screen.getByTestId('numbers-changed')).toHaveTextContent(
            'حد تاني ضاف أرقام',
        );
        expect(screen.getByTestId('added-numbers')).toHaveTextContent(
            'IMG_0480',
        );
        expect(numbers()).toHaveLength(1);
        expect(numbers()[0]).toHaveValue('0481');
        expect(screen.getByLabelText('رقم الصورة 3')).toBe(numbers()[0]);
    });

    it('has nothing left to save once someone else completed the entry', () => {
        openDialog();
        type(numbers()[0], '0482');
        fireEvent.click(screen.getByTestId('add-save'));

        act(() => {
            const { options } = lastSave();
            options.onFlash?.({
                waitingEntry: entry({ photoNumbers: ['IMG_0483'] }),
            });
            options.onError?.({ photo_numbers: 'حد تاني ضاف أرقام' });
            options.onFinish?.();
        });

        expect(screen.queryByTestId('photo-number-slot')).toBeNull();
        expect(screen.getByTestId('add-save')).toBeDisabled();
        expect(screen.getByTestId('add-cancel')).toBeEnabled();
    });

    it('keeps what was typed when the save fails', () => {
        openDialog();
        type(numbers()[0], '0482');
        fireEvent.click(screen.getByTestId('add-save'));

        act(() => {
            const { options } = lastSave();
            // false: no Inertia error page.
            expect(options.onNetworkError?.()).toBe(false);
            options.onFinish?.();
        });

        expect(screen.getByTestId('save-failed')).toHaveTextContent(
            'البيانات متحفظتش، حاول تاني',
        );
        expect(numbers()[0]).toHaveValue('0482');
        expect(screen.getByTestId('add-save')).toBeEnabled();
    });

    it('keeps its fields while the list changes behind it, and cancels', () => {
        const { rerender } = openDialog({ entries: [several] });
        type(numbers()[0], '0480');

        rerender(page({ entries: [] }));
        expect(numbers()[0]).toHaveValue('0480');

        fireEvent.click(screen.getByTestId('add-cancel'));
        expect(screen.queryByTestId('add-numbers-dialog')).toBeNull();
        expect(inertia.post).not.toHaveBeenCalled();
    });
});

describe('«تعديل» (D2-59 a)', () => {
    const access = {
        anyTime: false,
        dataSecondsLeft: 360,
        numberSecondsLeft: null,
    };

    it('opens the entry and comes back to this list', () => {
        render(page({ entries: [entry({ edit: access })] }));
        const button = screen.getByTestId('edit-entry');

        expect(button).toHaveAttribute(
            'href',
            '/entries/1/edit?back=%2Fentries%2Fwaiting%3Fsort%3Doldest',
        );
        expect(button).toHaveAttribute('title', 'متاح للتعديل 6 دقايق كمان');
    });

    it('is not shown when there is nothing the user can change', () => {
        render(
            page({
                entries: [
                    entry({ edit: { ...access, dataSecondsLeft: null } }),
                    entry({ id: 2, edit: null }),
                ],
            }),
        );

        expect(screen.queryByTestId('edit-entry')).toBeNull();
        expect(screen.queryByTestId('edit-locked')).toBeNull();
    });
});
