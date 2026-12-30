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
import PrintReportPage from '@/pages/reports/printing/index';
import type { Filters, Report } from '@/pages/reports/printing/types';

/*
 * The owner's printing report (T-015; PRD 00 D16; PRD 02 D2-34, D2-45,
 * D2-46, D2-58; PRD 03 D3-54; design-system.md DS-43).
 */

const inertia = vi.hoisted(() => ({ get: vi.fn(), reload: vi.fn() }));
const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({
    useLiveReload,
    LIVE_UPDATE_HEADER: 'X-Live-Update',
}));
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router: inertia,
    usePage: () => ({ url: '/reports/printing', props: {} }),
}));

const NAME: Report['names'][number] = {
    id: 1,
    name: 'يوسف أحمد',
    photoNumber: 'IMG_0482',
    date: '2026-12-17',
    time: '11:52',
    isToday: true,
    isYesterday: false,
    isThisYear: true,
    printedBy: 'كريم عادل',
};

const REPORT: Report = {
    from: '2026-12-17',
    to: '2026-12-17',
    total: 3,
    staff: [
        { id: 1, name: 'كريم عادل', count: 2 },
        { id: 2, name: 'حسام فتحي', count: 1 },
    ],
    names: [
        NAME,
        { ...NAME, id: 2 },
        { ...NAME, id: 3, name: 'سلمى', photoNumber: 'IMG_0471' },
    ],
};

const EMPTY: Report = { ...REPORT, total: 0, staff: [], names: [] };

const FILTERS: Filters = {
    period: 'today',
    day: null,
    from: null,
    to: null,
    sort: 'newest',
    page: 1,
    today: '2026-12-17',
    error: null,
};

const page = (report: Partial<Report> = {}, filters: Partial<Filters> = {}) => (
    <PrintReportPage
        report={{ ...REPORT, ...report }}
        filters={{ ...FILTERS, ...filters }}
    />
);

const pick = (period: string): void => {
    fireEvent.click(screen.getByTestId(`period-${period}`));
};

/** Types a date and waits for the page to ask for it. */
function choose(field: string, day: string): void {
    fireEvent.change(screen.getByTestId(field), { target: { value: day } });
    act(() => {
        vi.advanceTimersByTime(300);
    });
}

/** The query strings asked for, in order. */
const asked = (): string[] =>
    inertia.get.mock.calls.map(([url]) => String(url).split('?')[1] ?? '');

beforeEach(() => {
    vi.useFakeTimers();
    showLanguage('ar');
});

afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
});

describe('the numbers', () => {
    it('shows the total and each account with its bar', () => {
        render(page());

        expect(screen.getByTestId('report-total')).toHaveTextContent('3');

        const rows = screen.getAllByTestId('report-staff');
        expect(rows.map((row) => row.textContent)).toEqual([
            'كريم عادل2',
            'حسام فتحي1',
        ]);
        expect(
            rows.map(
                (row) => row.querySelector<HTMLElement>('[style]')?.style.width,
            ),
        ).toEqual(['100%', '50%']);
    });

    it('says so when nothing was printed', () => {
        render(page(EMPTY));

        expect(screen.getByTestId('report-total')).toHaveTextContent('0');
        expect(screen.getByTestId('report-staff-none')).toHaveTextContent(
            'مفيش صور اتطبعت في الفترة دي.',
        );
        expect(screen.getByTestId('names-none')).toBeVisible();
        expect(screen.queryByRole('table')).toBeNull();
    });

    it('stays live, for printings and corrected entries', () => {
        render(page());

        expect(useLiveReload).toHaveBeenCalledWith(
            'entries',
            ['.print_status.changed', '.entry.updated'],
            ['report', 'filters'],
        );
    });
});

describe('midnight', () => {
    it('asks for the new day, with as many names as the screen shows', () => {
        vi.setSystemTime(new Date('2026-12-17T21:59:30Z'));
        render(page());

        act(() => {
            vi.advanceTimersByTime(180_000);
        });

        expect(inertia.reload).toHaveBeenCalledWith(
            expect.objectContaining({
                only: ['report', 'filters'],
                async: true,
            }),
        );
    });
});

describe('the line under the period', () => {
    it.each([
        ['2026-12-17', '2026-12-17', 'الخميس 17 ديسمبر 2026'],
        ['2026-12-10', '2026-12-17', 'من 10 إلى 17 ديسمبر 2026'],
        ['2026-11-28', '2026-12-05', 'من 28 نوفمبر 2026 إلى 5 ديسمبر 2026'],
        ['2025-12-10', '2026-12-17', 'من 10 ديسمبر 2025 إلى 17 ديسمبر 2026'],
        ['2026-12-01', null, 'من 1 ديسمبر 2026 لحد النهاردة'],
        [null, '2026-12-05', 'لحد 5 ديسمبر 2026'],
    ])('in Arabic: %s – %s', (from, to, text) => {
        render(page({ from, to }));

        expect(screen.getByTestId('report-period-text').textContent).toBe(text);
    });

    it.each([
        ['2026-12-17', '2026-12-17', 'Thursday 17 December 2026'],
        ['2026-12-10', '2026-12-17', '10 – 17 December 2026'],
        [
            '2026-11-28',
            '2026-12-05',
            'From 28 November 2026 to 5 December 2026',
        ],
        ['2026-12-01', null, 'From 1 December 2026 until today'],
        [null, '2026-12-05', 'Until 5 December 2026'],
    ])('in English: %s – %s', (from, to, text) => {
        act(() => showLanguage('en'));
        render(page({ from, to }));

        expect(screen.getByTestId('report-period-text').textContent).toBe(text);
    });
});

describe('the period', () => {
    it('asks for a quick pick at once, and not for the one shown', () => {
        render(page());

        pick('today');
        expect(inertia.get).not.toHaveBeenCalled();

        pick('last_7_days');
        expect(asked()).toEqual(['period=last_7_days']);
        expect(screen.getByTestId('period-last_7_days')).toHaveAttribute(
            'aria-pressed',
            'true',
        );
    });

    it('opens an empty day field and asks once a day is chosen', () => {
        render(page());

        pick('day');
        expect(screen.getByTestId('report-day')).toHaveValue('');
        expect(inertia.get).not.toHaveBeenCalled();

        choose('report-day', '2026-12-14');
        expect(asked()).toEqual(['day=2026-12-14&period=day']);
    });

    it('keeps the report when the day is emptied', () => {
        render(page({}, { period: 'day', day: '2026-12-14' }));

        choose('report-day', '');

        expect(screen.getByTestId('report-day')).toHaveValue('');
        expect(inertia.get).not.toHaveBeenCalled();
    });

    it('asks for one end of a range, then for both', () => {
        render(page());

        pick('range');
        choose('report-from', '2026-12-01');
        choose('report-to', '2026-12-10');

        expect(asked()).toEqual([
            'from=2026-12-01&period=range',
            'from=2026-12-01&to=2026-12-10&period=range',
        ]);
    });

    it('forgets a range whose two dates were emptied', () => {
        render(
            page({}, { period: 'range', from: '2026-12-01', to: '2026-12-10' }),
        );

        choose('report-from', '');
        choose('report-to', '');
        // Emptying the second changes nothing.
        expect(asked()).toEqual(['to=2026-12-10&period=range']);

        choose('report-from', '2026-12-05');
        expect(asked()[1]).toBe('from=2026-12-05&period=range');
    });

    it('keeps the report when the fields of another kind open', () => {
        render(page({}, { period: 'day', day: '2026-12-14' }));

        pick('range');

        expect(screen.getByTestId('report-from')).toHaveValue('');
        expect(screen.getByTestId('report-to')).toHaveValue('');
        expect(inertia.get).not.toHaveBeenCalled();
    });

    it('takes no day after today', () => {
        render(page());

        pick('day');
        choose('report-day', '2026-12-18');

        expect(screen.getByTestId('report-day')).toHaveAttribute(
            'max',
            '2026-12-17',
        );
        expect(inertia.get).not.toHaveBeenCalled();
    });

    it('shows the line of a backwards range until one of its dates goes', () => {
        const wrong: Partial<Filters> = {
            period: 'range',
            from: '2026-12-10',
            to: '2026-12-01',
            error: 'range',
        };
        render(page({}, wrong));

        expect(screen.getByTestId('filter-error')).toHaveTextContent(
            'تاريخ (من) لازم يكون قبل (إلى) أو نفس اليوم.',
        );

        pick('day');
        expect(screen.queryByTestId('filter-error')).toBeNull();
    });

    it('shows the line of a wrong value, which choosing today takes away', () => {
        // The server shows today when it leaves a value out.
        render(page({}, { error: 'invalid' }));

        expect(screen.getByTestId('filter-error')).toBeVisible();

        pick('today');
        expect(inertia.get).toHaveBeenCalledOnce();
    });
});

describe('the customer names', () => {
    it('shows one row per printing', () => {
        render(page());

        const rows = screen.getAllByTestId('report-name');
        expect(rows).toHaveLength(3);
        expect(
            within(rows[0])
                .getAllByRole('cell')
                .map((cell) => cell.textContent),
        ).toEqual(['يوسف أحمد', 'IMG_0482', 'النهاردة 11:52', 'كريم عادل']);
    });

    it('hides them, with the sort, and shows them again', () => {
        render(page({ total: 60 }));
        const box = screen.getByRole('checkbox', {
            name: 'إظهار أسماء العملاء المطبوعة',
        });
        expect(box).toBeChecked();

        fireEvent.click(box);
        expect(screen.queryByRole('table')).toBeNull();
        expect(screen.queryByTestId('names-sort')).toBeNull();
        expect(screen.queryByTestId('show-more')).toBeNull();
        expect(screen.getByTestId('names-hidden')).toHaveTextContent(
            'فعّل الاختيار لعرض أسماء العملاء اللي اتطبعت في الفترة.',
        );

        fireEvent.click(box);
        expect(screen.getByRole('table')).toBeVisible();
        // Only this screen changed.
        expect(inertia.get).not.toHaveBeenCalled();
    });

    it('asks for the next 50 of the same report', () => {
        render(page({ total: 60 }, { period: 'last_7_days', sort: 'oldest' }));

        fireEvent.click(screen.getByTestId('show-more'));

        expect(asked()).toEqual(['period=last_7_days&sort=oldest&page=2']);
    });

    it('has no «عرض المزيد» once all are shown', () => {
        render(page());

        expect(screen.queryByTestId('show-more')).toBeNull();
    });

    it('starts again from the first 50 for another period, keeping the sort', () => {
        render(page({ total: 300 }, { sort: 'oldest', page: 3 }));

        pick('yesterday');

        expect(asked()).toEqual(['period=yesterday&sort=oldest']);
    });
});
