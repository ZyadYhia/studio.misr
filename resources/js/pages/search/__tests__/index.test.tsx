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
import SearchPage from '@/pages/search/index';
import type { Filters, SearchResult } from '@/pages/search/types';

/*
 * Search and copy (T-013; PRD 02 D2-5 – D2-8, D2-27 – D2-31, D2-42, D2-45 –
 * D2-47, D2-53, D2-57; PRD 03 D3-36, D3-54; design-system.md DS-42).
 */

type VisitOptions = { onSuccess?: () => void; onFinish: () => void };

const inertia = vi.hoisted(() => ({
    get: vi.fn(),
    put: vi.fn(),
    reload: vi.fn(),
    on: vi.fn(),
}));
const useLiveReload = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => ({
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
}));

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));
vi.mock('sonner', () => ({ toast }));
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Link: ({ children, ...props }: { children: ReactNode; href: string }) => (
        <a {...props}>{children}</a>
    ),
    setLayoutProps: vi.fn(),
    router: inertia,
    usePage: () => ({ url: '/search?photo_number=45', props: {} }),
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

const writeText = vi.fn<(text: string) => Promise<void>>();
Object.defineProperty(navigator, 'clipboard', { value: { writeText } });

/** A result whose photos are these: true is printed. */
function result(
    id: number,
    photos: boolean[] = [false],
    overrides: Partial<SearchResult> = {},
    photosExpected = photos.length,
): SearchResult {
    const photosPrinted = photos.filter(Boolean).length;

    return {
        id,
        name: `عميل ${id}`,
        extra1: null,
        extra2: null,
        mobile: null,
        date: '2026-12-17',
        time: '12:10',
        isToday: true,
        isYesterday: false,
        isThisYear: true,
        print: {
            entryId: id,
            version: 1,
            status:
                photosPrinted === photosExpected ? 'printed' : 'not_printed',
            photosPrinted,
            photosExpected,
            photos: photos.map((isPrinted, index) => ({
                id: id * 10 + index,
                fullNumber: `IMG_${id}00${index}`,
                status: isPrinted ? 'printed' : 'not_printed',
            })),
        },
        edit: null,
        ...overrides,
    };
}

const NO_FILTERS: Filters = {
    photoNumber: null,
    name: null,
    mobile: null,
    status: null,
    period: null,
    from: null,
    to: null,
    older: false,
    sort: 'newest',
    page: 1,
    today: '2026-12-17',
    error: null,
};

type Shown = {
    entries?: SearchResult[];
    total?: number;
    filters?: Partial<Filters>;
    canSeeMobile?: boolean;
    canMarkPrinted?: boolean;
    canViewHistory?: boolean;
};

function show(shown: Shown = {}) {
    const page = ({ entries = [], total, filters, ...can }: Shown) => (
        <SearchPage
            results={{ entries, total: total ?? entries.length }}
            filters={{ ...NO_FILTERS, ...filters }}
            canSeeMobile
            canMarkPrinted
            canViewHistory={false}
            {...can}
        />
    );
    const { rerender } = render(page(shown));

    /** New data from the server. */
    return (next: Shown) => rerender(page({ ...shown, ...next }));
}

const byId = (id: string) => screen.getByTestId(id);
const press = (id: string) => fireEvent.click(byId(id));
const type = (id: string, value: string) =>
    fireEvent.change(byId(id), { target: { value } });
/** The last search is answered, or cancelled. */
const answered = (): void => {
    const [, , options] = inertia.get.mock.lastCall as [
        string,
        unknown,
        VisitOptions,
    ];

    act(() => options.onFinish());
};
const pressed = (id: string) => byId(id).getAttribute('aria-pressed');
const wait = (ms = 300): void => {
    act(() => {
        vi.advanceTimersByTime(ms);
    });
};

/** The addresses searched, in order. */
const searches = () => inertia.get.mock.calls.map(([url]) => String(url));
const copyButton = (field: string, card = 0) =>
    within(screen.getAllByTestId(`field-${field}`)[card]).getByTestId('copy');

async function copy(field: string, card = 0): Promise<void> {
    await act(async () => {
        fireEvent.click(copyButton(field, card));
        await Promise.resolve();
    });
}

beforeEach(() => {
    vi.useFakeTimers();
    showLanguage('ar');
    vi.clearAllMocks();
    writeText.mockResolvedValue(undefined);
});

afterEach(() => {
    vi.useRealTimers();
});

describe('a result', () => {
    it('shows its numbers, time, status, texts and mobile', () => {
        show({
            entries: [
                result(1, [false, false], {
                    extra1: 'KG2',
                    mobile: '01012344821',
                }),
            ],
        });
        const card = byId('search-result');

        expect(card).toHaveTextContent('IMG_1000');
        expect(card).toHaveTextContent('IMG_1001');
        expect(byId('result-entered')).toHaveTextContent('النهاردة 12:10');
        expect(byId('print-status-badge')).toHaveTextContent('لم تُطبع');
        expect(byId('field-name')).toHaveTextContent('عميل 1');
        expect(byId('field-extra_1')).toHaveTextContent('KG2');
        expect(byId('field-extra_2')).toHaveTextContent('—');
        expect(byId('result-mobile')).toHaveTextContent('01012344821');
        expect(screen.queryByTestId('result-waiting')).toBeNull();
        expect(screen.queryByTestId('result-history')).toBeNull();
    });

    it('has the empty calendar beside its day', () => {
        show({ entries: [result(1)] });
        const icon = byId('result-entered').querySelector('svg');

        expect(icon).toHaveClass('lucide-calendar');
        expect(icon).not.toHaveClass('lucide-calendar-days');
    });

    it('writes its day, with the year only for an earlier one', () => {
        const day = { isToday: false, time: '13:40' };
        show({
            entries: [
                result(1, [false], { ...day, isYesterday: true }),
                result(2, [false], { ...day, date: '2026-12-15' }),
                result(3, [false], {
                    ...day,
                    date: '2025-12-31',
                    isThisYear: false,
                }),
            ],
        });

        expect(
            screen
                .getAllByTestId('result-entered')
                .map(({ textContent }) => textContent),
        ).toEqual([
            'امبارح 13:40',
            'الثلاثاء 15 ديسمبر 13:40',
            'الأربعاء 31 ديسمبر 2025 13:40',
        ]);
    });

    it('missing a number is waiting: only its printed photos can be set back', () => {
        show({
            entries: [result(1, [false], {}, 3), result(2, [true], {}, 3)],
        });
        const [none, printed] = screen.getAllByTestId('search-result');

        expect(none).toHaveTextContent('في انتظار رقم الصورة (1 من 3)');
        expect(within(none).queryByTestId('print-control')).toBeNull();
        expect(within(none).queryByTestId('print-status-badge')).toBeNull();
        expect(within(printed).getByTestId('print-control')).toHaveTextContent(
            'رجوع لـ «لم تُطبع»',
        );
        expect(printed).toHaveTextContent('طُبع 1 من 3');
    });

    it('shows only what the permissions allow', () => {
        const update = show({
            entries: [result(7, [false], { mobile: '010' })],
            canViewHistory: true,
        });

        expect(byId('result-history')).toHaveAttribute(
            'href',
            '/activity?entry=7',
        );

        update({
            canSeeMobile: false,
            canMarkPrinted: false,
            canViewHistory: false,
        });

        expect(screen.queryByTestId('result-mobile')).toBeNull();
        expect(screen.queryByTestId('search-mobile')).toBeNull();
        expect(screen.queryByTestId('print-control')).toBeNull();
        expect(screen.queryByTestId('result-history')).toBeNull();
        expect(byId('print-status-badge')).toBeInTheDocument();
    });
});

describe('copying', () => {
    const texts = { extra1: 'نفس النص', extra2: 'نفس النص' };

    it('has one button per field with text, and none for the mobile or all', () => {
        show({
            entries: [result(1, [false], { extra1: 'KG2', mobile: '010' })],
        });

        expect(screen.getAllByTestId('copy')).toHaveLength(2);
        expect(copyButton('name')).toHaveAccessibleName('نسخ الاسم');
        expect(within(byId('field-extra_2')).queryByTestId('copy')).toBeNull();
    });

    it('copies the text as saved and says so for a moment', async () => {
        show({ entries: [result(1, [false], { name: 'مُحَمَّد  أحمد' })] });

        await copy('name');

        expect(writeText).toHaveBeenCalledExactlyOnceWith('مُحَمَّد  أحمد');
        expect(copyButton('name')).toHaveTextContent('تم النسخ');
        expect(toast.success).toHaveBeenCalledWith(
            'تم نسخ «الاسم»',
            expect.anything(),
        );

        wait(1800);
        expect(copyButton('name')).toHaveTextContent(/^نسخ$/);
        expect(inertia.put).not.toHaveBeenCalled();
        expect(inertia.get).not.toHaveBeenCalled();
    });

    it('marks only the button pressed when two fields have the same text', async () => {
        show({
            entries: [result(1, [false], texts), result(2, [false], texts)],
        });

        await copy('extra_1');
        expect(copyButton('extra_1')).toHaveTextContent('تم النسخ');
        expect(copyButton('extra_2')).toHaveTextContent(/^نسخ$/);
        expect(copyButton('extra_1', 1)).toHaveTextContent(/^نسخ$/);

        wait(1000);
        await copy('extra_2');
        wait(1000);
        expect(copyButton('extra_1')).toHaveTextContent(/^نسخ$/);
        expect(copyButton('extra_2')).toHaveTextContent('تم النسخ');
    });

    it('that fails shows an error and selects the text', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        writeText.mockRejectedValue(new Error('denied'));
        show({ entries: [result(1)] });

        await copy('name');

        expect(toast.error).toHaveBeenCalledWith(
            'النص ما اتنسخش، حاول تاني',
            expect.anything(),
        );
        expect(toast.success).not.toHaveBeenCalled();
        expect(copyButton('name')).toHaveTextContent(/^نسخ$/);
        expect(window.getSelection()?.toString()).toBe('عميل 1');
    });
});

describe('the search form', () => {
    it('searches once typing stops, and keeps what was typed together', () => {
        show();

        type('search-photo-number', '4');
        type('search-photo-number', '45');
        type('search-name', 'علي');
        type('search-mobile', '0917');
        expect(searches()).toEqual([]);

        wait();
        expect(searches().at(-1)).toBe(
            `/search?photo_number=45&name=${encodeURIComponent('علي')}&mobile=0917`,
        );
    });

    it('starts again from the first 50, keeping older results and the sort', () => {
        show({
            filters: { older: true, sort: 'oldest', page: 3, name: 'x' },
        });

        type('search-photo-number', '45');
        wait();

        expect(searches()).toEqual([
            '/search?photo_number=45&name=x&older=1&sort=oldest',
        ]);
    });

    it('asks for nothing when the search did not change', () => {
        show({ filters: { page: 2, photoNumber: '45' } });

        type('search-photo-number', '45 ');
        wait();

        expect(searches()).toEqual([]);
    });
});

describe('the date', () => {
    it('picks a period, and pressing it again clears it', () => {
        const update = show();

        press('period-last_7_days');
        expect(searches()).toEqual(['/search?period=last_7_days']);
        expect(screen.queryByTestId('clear-date')).toBeNull();

        answered();
        update({ filters: { period: 'last_7_days' } });
        expect(pressed('period-last_7_days')).toBe('true');
        expect(byId('results-title')).toHaveTextContent(
            'النتائج في الفترة المختارة',
        );
        expect(screen.queryByTestId('show-older')).toBeNull();

        press('period-last_7_days');
        expect(searches().at(-1)).toBe('/search');
    });

    it('opens two empty fields and searches nothing until a date is chosen', () => {
        show({ filters: { period: 'yesterday' } });

        press('period-custom');
        wait();

        expect(byId('search-from')).toHaveValue('');
        expect(byId('search-to')).toHaveValue('');
        expect(byId('search-to')).toHaveAttribute('max', '2026-12-17');
        expect(searches()).toEqual([]);
        expect(pressed('period-custom')).toBe('true');
        expect(pressed('period-yesterday')).toBe('false');
        // The quick pick's results are still shown (D2-57 g).
        expect(byId('clear-date')).toBeInTheDocument();

        type('search-from', '2026-12-15');
        wait();
        expect(searches()).toEqual(['/search?from=2026-12-15']);
    });

    it('does not search a day after today, and shows the day before it again', () => {
        show({ filters: { from: '2026-12-15' } });

        type('search-from', '2026-12-18');
        wait();
        expect(searches()).toEqual([]);

        fireEvent.blur(byId('search-from'));
        wait();
        expect(byId('search-from')).toHaveValue('2026-12-15');
        expect(searches()).toEqual([]);
    });

    it('clears both dates and closes the fields', () => {
        show({ filters: { from: '2026-12-15', to: '2026-12-16' } });

        press('clear-date');

        expect(searches()).toEqual(['/search']);
        expect(screen.queryByTestId('search-from')).toBeNull();
    });

    it('says why a wrong range was left out, and shows today', () => {
        const update = show({
            filters: { from: '2026-12-16', to: '2026-12-15', error: 'range' },
        });

        expect(byId('filter-error')).toHaveTextContent(
            'تاريخ (من) لازم يكون قبل (إلى) أو نفس اليوم.',
        );
        expect(byId('search-from')).toHaveValue('2026-12-16');
        expect(byId('results-title')).toHaveTextContent('نتائج النهاردة');
        expect(byId('show-older')).toBeInTheDocument();

        update({ filters: { error: 'invalid' } });
        expect(byId('filter-error')).toHaveTextContent(
            'فيه فلتر مش صحيح، اتشال من البحث.',
        );
    });
});

describe('the results', () => {
    it.each([
        [0, '0 نتيجة'],
        [1, 'نتيجة واحدة'],
        [2, 'نتيجتين'],
        [3, '3 نتائج'],
        [11, '11 نتيجة'],
        [100, '100 نتيجة'],
        [103, '103 نتائج'],
    ])('counts %i', (total, text) => {
        show({ total });

        expect(byId('results-count').textContent).toBe(text);
    });

    it('shows older results from all days', () => {
        const update = show({ entries: [result(1)] });
        expect(byId('results-title')).toHaveTextContent('نتائج النهاردة');
        expect(screen.queryByTestId('show-more')).toBeNull();

        press('show-older');
        expect(searches()).toEqual(['/search?older=1']);

        update({ filters: { older: true } });
        expect(byId('results-title')).toHaveTextContent('كل النتائج');
        expect(screen.queryByTestId('show-older')).toBeNull();
    });

    it.each([
        ['a name', { name: 'خالد' }],
        ['a mobile', { mobile: '0150' }],
        [
            'a name with a wrong range',
            { name: 'خالد', error: 'range' as const },
        ],
    ])('searches all days for %s, until a date is chosen', (_, typed) => {
        const update = show({ filters: typed });
        expect(byId('results-title')).toHaveTextContent('كل النتائج');
        expect(screen.queryByTestId('show-older')).toBeNull();

        update({ filters: { ...typed, error: null, period: 'today' } });
        expect(byId('results-title')).toHaveTextContent(
            'النتائج في الفترة المختارة',
        );
        expect(screen.queryByTestId('show-older')).toBeNull();

        update({ filters: {} });
        expect(byId('results-title')).toHaveTextContent('نتائج النهاردة');
        expect(byId('show-older')).toBeInTheDocument();
    });

    it('stays on today for a photo number or a print status', () => {
        show({ filters: { photoNumber: '45', status: 'printed' } });

        expect(byId('results-title')).toHaveTextContent('نتائج النهاردة');
        expect(byId('show-older')).toBeInTheDocument();
    });

    it('adds the next 50 once, however often the button is pressed', () => {
        const update = show({
            entries: [result(1)],
            total: 124,
            filters: { older: true, page: 2 },
        });

        press('show-more');
        press('show-more');
        expect(searches()).toEqual(['/search?older=1&page=3']);

        update({ total: 1 });
        expect(screen.queryByTestId('show-more')).toBeNull();
    });

    it('says only that nothing was found', () => {
        show();

        expect(byId('search-empty').textContent).toBe('لا توجد نتائج');
    });

    it('is live and moves to the new day', () => {
        show();

        expect(useLiveReload).toHaveBeenCalledWith(
            'entries',
            [
                '.entry.created',
                '.photo_number.added',
                '.print_status.changed',
                '.entry.updated',
            ],
            ['results', 'filters'],
        );
    });

    it('is in English too', () => {
        showLanguage('en');
        show({
            total: 1,
            entries: [result(1, [false], {}, 3)],
        });

        expect(byId('results-title')).toHaveTextContent("Today's results");
        expect(byId('results-count')).toHaveTextContent('1 result');
        expect(byId('result-waiting')).toHaveTextContent(
            'Waiting for photo number (1 of 3)',
        );
        expect(copyButton('name')).toHaveAccessibleName('Copy Name');
    });
});

describe('the print status', () => {
    const finish = (): void => {
        const options = inertia.put.mock.lastCall?.[2] as VisitOptions;

        act(() => {
            options.onSuccess?.();
            options.onFinish();
        });
    };

    it('holds a search until the change is saved', () => {
        show({ entries: [result(1), result(2)] });

        type('search-name', 'علي');
        fireEvent.click(screen.getAllByTestId('print-control')[0]);

        expect(byId('search-photo-number')).toBeDisabled();
        expect(screen.getAllByTestId('print-control')[1]).toBeDisabled();
        wait();
        expect(searches()).toEqual([]);

        finish();
        expect(searches()).toEqual([
            `/search?name=${encodeURIComponent('علي')}`,
        ]);
        expect(byId('search-photo-number')).toBeEnabled();
    });

    it('asks again for a search the change cancelled', () => {
        show({ entries: [result(1)] });

        press('show-older');
        press('print-control');
        answered();
        finish();

        expect(searches()).toEqual(['/search?older=1', '/search?older=1']);
    });

    it('of several photos: the dialog stays when the entry leaves the results', () => {
        const update = show({ entries: [result(1, [false, false, false])] });

        press('print-control');
        update({ entries: [] });

        expect(byId('printed-photos-dialog')).toHaveTextContent('عميل 1');
        expect(screen.getAllByTestId('printed-photo')).toHaveLength(3);

        fireEvent.click(screen.getAllByRole('checkbox')[2]);
        press('printed-photos-save');
        expect(inertia.put.mock.lastCall?.[1]).toEqual({
            version: 1,
            printed: [10, 11],
        });

        finish();
        expect(screen.queryByTestId('printed-photos-dialog')).toBeNull();
    });
});

describe('«تعديل» (D2-59 a, b)', () => {
    const access = (
        overrides: Partial<NonNullable<SearchResult['edit']>> = {},
    ) => ({
        anyTime: false,
        dataSecondsLeft: null,
        numberSecondsLeft: null,
        ...overrides,
    });
    const showEdit = (edit: SearchResult['edit']) =>
        show({ entries: [result(7, [false], { edit })] });
    const editButton = () => screen.queryByTestId('edit-entry');

    afterEach(() => vi.useRealTimers());

    it('opens the entry and comes back to this search', () => {
        showEdit(access({ anyTime: true }));

        expect(editButton()).toHaveTextContent('تعديل');
        expect(editButton()).toHaveAttribute(
            'href',
            '/entries/7/edit?back=%2Fsearch%3Fphoto_number%3D45',
        );
        expect(editButton()).not.toHaveAttribute('title');
        expect(screen.queryByTestId('edit-locked')).toBeNull();
    });

    it.each([
        [{ dataSecondsLeft: 301 }, 'متاح للتعديل 6 دقايق كمان'],
        [{ dataSecondsLeft: 120 }, 'متاح للتعديل دقيقتين كمان'],
        [{ dataSecondsLeft: 60 }, 'متاح للتعديل دقيقة كمان'],
        [{ numberSecondsLeft: 420 }, 'تصحيح الرقم اللي ضفته متاح 7 دقايق كمان'],
    ])('says how long is left: %o', (left, title) => {
        showEdit(access(left));

        expect(editButton()).toHaveAttribute('title', title);
    });

    it('counts down, and ends as «التعديل لصاحب الاستوديو»', () => {
        vi.useFakeTimers();
        showEdit(access({ dataSecondsLeft: 70 }));
        expect(editButton()).toHaveAttribute(
            'title',
            'متاح للتعديل دقيقتين كمان',
        );

        act(() => void vi.advanceTimersByTime(15_000));
        expect(editButton()).toHaveAttribute(
            'title',
            'متاح للتعديل دقيقة كمان',
        );

        act(() => void vi.advanceTimersByTime(60_000));
        expect(editButton()).toBeNull();
        expect(screen.getByTestId('edit-locked')).toHaveTextContent(
            'التعديل لصاحب الاستوديو',
        );
        expect(screen.getByTestId('edit-locked')).toHaveAttribute(
            'title',
            'عدّت أكتر من 10 دقايق على الحفظ، التعديل متاح لصاحب الاستوديو فقط',
        );
    });

    it('shows nothing to a user who never edits', () => {
        showEdit(null);

        expect(editButton()).toBeNull();
        expect(screen.queryByTestId('edit-locked')).toBeNull();
    });
});
