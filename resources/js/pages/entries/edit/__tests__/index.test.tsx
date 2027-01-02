import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    onTestFinished,
    vi,
} from 'vite-plus/test';
import type { LiveProps } from '@/hooks/live-reloads';
import { forgetReload, keepLive } from '@/hooks/live-reloads';
import { showLanguage } from '@/lib/i18n';
import EditEntry from '@/pages/entries/edit/index';
import type { EditedEntry, Props } from '@/pages/entries/edit/types';

/*
 * The edit screen (T-014; PRD 02 D2-4, D2-10, D2-35 – D2-37, D2-42 – D2-44,
 * D2-49, D2-50, D2-53, D2-59; PRD 01 D1-32 – D1-38; design-system.md DS-44).
 */

type VisitOptions = {
    onSuccess: () => void;
    onError: (errors: Record<string, string>) => void;
    onHttpException: () => boolean | void;
    onNetworkError: () => boolean | void;
    onFinish: () => void;
};

const inertia = vi.hoisted(() => ({
    put: vi.fn(),
    visit: vi.fn(),
    reload: vi.fn(),
    on: vi.fn(),
}));
const useLiveReload = vi.hoisted(() => vi.fn());
const setLayoutProps = vi.hoisted(() => vi.fn());
const screens = vi.hoisted(() => ({ allowed: ['search.index'] }));

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Link: ({ children, ...props }: { children: ReactNode; href: string }) => (
        <a {...props}>{children}</a>
    ),
    setLayoutProps,
    router: inertia,
    usePage: () => ({
        url: '/entries/1/edit',
        props: { navigation: { screens: screens.allowed } },
    }),
}));

/** What live-reloads.ts listens with for a page being shown (T-051). */
const onNavigate = (
    inertia.on.mock.calls as [
        string,
        (event: { detail: { type: string } }) => void,
    ][]
).find(([type]) => type === 'navigate')?.[1];

type Photo = { number?: string; printed?: boolean; canCorrect?: boolean };

/** An entry with these photos, as staff see it 4 minutes after it was saved. */
function entry(
    photos: Photo[] = [{}],
    overrides: Partial<EditedEntry> = {},
    { version = 1, expected = photos.length } = {},
): EditedEntry {
    const all = photos.map(
        ({ number = '0482', printed = false, canCorrect = true }, index) => ({
            id: index + 1,
            prefix: 'IMG_',
            number,
            status: printed ? ('printed' as const) : ('not_printed' as const),
            canCorrect,
        }),
    );
    const photosPrinted = all.filter(
        ({ status }) => status === 'printed',
    ).length;

    return {
        id: 1,
        name: 'يوسف أحمد',
        extra1: 'الصف الثالث',
        extra2: null,
        mobile: '01012344821',
        date: '2026-12-17',
        time: '12:10',
        isToday: true,
        isYesterday: false,
        isThisYear: true,
        enteredBy: 'عميل',
        enteredOnTablet: true,
        photoNumbers: all,
        print: {
            entryId: 1,
            version,
            status:
                photosPrinted > 0 && photosPrinted === expected
                    ? 'printed'
                    : 'not_printed',
            photosPrinted,
            photosExpected: expected,
            photos: all.map(({ id, prefix, number, status }) => ({
                id,
                fullNumber: prefix + number,
                status,
            })),
        },
        canEditData: true,
        canAddNumbers: true,
        window: 'open',
        closesAt: '12:20',
        secondsLeft: 360,
        ...overrides,
    };
}

const locked: Partial<EditedEntry> = {
    canEditData: false,
    canAddNumbers: false,
    window: 'closed',
    closesAt: null,
    secondsLeft: null,
};

const owner: Partial<Props> = {
    canCorrectAnyNumber: true,
    canChangePrintStatus: true,
    canViewHistory: true,
};

function page(props: Partial<Props> = {}) {
    return (
        <EditEntry
            entry={entry()}
            prefixes={[
                { id: 1, value: 'IMG_', isDefault: true },
                { id: 2, value: 'DSC_', isDefault: false },
            ]}
            photoNumbersToday={['IMG_0482', 'IMG_0479']}
            canSeeMobile
            canCorrectNumbers
            canCorrectAnyNumber={false}
            mayAddNumbers
            canChangePrintStatus={false}
            canViewHistory={false}
            backUrl="/search?photo_number=45"
            {...props}
        />
    );
}

function show(props: Partial<Props> = {}) {
    const view = render(page(props));

    return (next: Partial<Props>) => view.rerender(page({ ...props, ...next }));
}

const field = (name: string) => screen.getByTestId(`field-${name}`);
const numbers = () => screen.getAllByTestId('photo-number-number');
const save = () => screen.getByTestId('save');
const type = (element: HTMLElement, value: string) =>
    fireEvent.change(element, { target: { value } });

function confirmSave(): {
    data: Record<string, unknown>;
    options: VisitOptions;
} {
    fireEvent.click(save());
    fireEvent.click(screen.getByTestId('confirm-save'));
    const [url, data, options] = inertia.put.mock.lastCall as [
        string,
        Record<string, unknown>,
        VisitOptions,
    ];
    expect(url).toBe('/entries/1');

    return { data, options };
}

beforeEach(() => {
    inertia.put.mockReset();
    inertia.visit.mockReset();
    useLiveReload.mockReset();
    setLayoutProps.mockReset();
    screens.allowed = ['search.index'];
    showLanguage('ar');
});

afterEach(() => vi.useRealTimers());

describe('what it shows', () => {
    it('has the entry, who entered it, the banner and the time left', () => {
        show();

        expect(screen.getByRole('heading')).toHaveTextContent(
            'تعديل بيانات عميل',
        );
        expect(screen.getByTestId('entered')).toHaveTextContent(
            'اتسجّلت النهاردة 12:10 من حساب «عميل» (التابلت)',
        );
        expect(screen.getByTestId('saved-numbers')).toHaveTextContent(
            'IMG_0482',
        );
        expect(screen.getByTestId('check-banner')).toBeInTheDocument();
        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            'تقدر تعدّل البيانات دي لحد 12:20 (فاضل 6 دقايق).',
        );
        expect(field('name')).toHaveValue('يوسف أحمد');
        expect(field('mobile')).toHaveValue('01012344821');
        expect(numbers()[0]).toHaveValue('0482');
        expect(screen.queryByTestId('entry-history')).toBeNull();
        expect(screen.queryByTestId('print-statuses')).toBeNull();
        expect(screen.queryByTestId('duplicate-warning')).toBeNull();
    });

    it('has «البحث» before its title in the header, for users who may search', () => {
        const page = { title: 'تعديل بيانات عميل', href: '/entries/1/edit' };
        show();
        expect(setLayoutProps).toHaveBeenLastCalledWith({
            breadcrumbs: [{ title: 'البحث', href: '/search' }, page],
        });

        screens.allowed = [];
        show();
        expect(setLayoutProps).toHaveBeenLastCalledWith({
            breadcrumbs: [page],
        });
    });

    it('names a staff account alone', () => {
        show({
            entry: entry([], { enteredBy: 'سارة', enteredOnTablet: false }),
        });

        expect(screen.getByTestId('entered')).toHaveTextContent(
            /من حساب «سارة»$/,
        );
    });

    it('counts down and says when the time is up, with the fields still open', () => {
        vi.useFakeTimers();
        show({ entry: entry([{}], { secondsLeft: 65 }) });
        const text = () => screen.getByTestId('edit-window').textContent;
        expect(text()).toContain('(فاضل دقيقتين)');

        act(() => void vi.advanceTimersByTime(10_000));
        expect(text()).toContain('(فاضل دقيقة)');

        act(() => void vi.advanceTimersByTime(60_000));
        expect(text()).toBe('تقدر تعدّل البيانات دي لحد 12:20 (الوقت خلص).');
        expect(field('name')).toBeEnabled();
    });

    it('takes the time left from the latest data, also without a newer version', () => {
        const text = () => screen.getByTestId('edit-window').textContent;
        const update = show();
        type(field('name'), 'سارة');
        expect(text()).toContain('(فاضل 6 دقايق)');

        update({ entry: entry([{}], { secondsLeft: 65 }) });
        expect(text()).toContain('(فاضل دقيقتين)');

        // Over while the user was on another page (D2-59 c, T-051).
        update({ entry: entry([{ canCorrect: false }], locked) });
        expect(text()).toBe('تقدر تعدّل البيانات دي لحد 12:20 (الوقت خلص).');
        expect(field('name')).toBeEnabled();
        expect(field('name')).toHaveValue('سارة');
        expect(screen.queryByTestId('entry-changed')).toBeNull();
    });

    it("does not show a number's time as the data's", () => {
        const update = show();
        update({
            entry: entry([{}], {
                ...locked,
                window: 'own_numbers',
                closesAt: '12:27',
                secondsLeft: 420,
            }),
        });

        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            'لحد 12:20 (الوقت خلص).',
        );
    });

    it('locks everything after the time', () => {
        show({ entry: entry([{ canCorrect: false }], locked) });

        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            'عدّت أكتر من 10 دقايق على الحفظ. التعديل دلوقتي لصاحب الاستوديو بس.',
        );
        expect(field('name')).toBeDisabled();
        expect(numbers()[0]).toBeDisabled();
        expect(screen.getByTestId('photo-count-more')).toBeDisabled();
        expect(save()).toBeDisabled();
    });

    it('leaves only the own number open, and sends only it', () => {
        show({
            entry: entry(
                [{ number: '0001' }, { number: '0002', canCorrect: false }],
                {
                    ...locked,
                    window: 'own_numbers',
                    closesAt: '12:41',
                    secondsLeft: 420,
                },
                { expected: 3 },
            ),
        });

        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            'تقدر تصحّح الرقم اللي أنت ضفته لحد 12:41 (فاضل 7 دقايق).',
        );
        expect(field('name')).toBeDisabled();
        expect(numbers().map((input) => input.matches(':disabled'))).toEqual([
            false,
            true,
            true,
        ]);

        type(numbers()[0], '0009');
        expect(confirmSave().data).toEqual({
            version: 1,
            corrected: [{ id: 1, prefix: 'IMG_', number: '0009' }],
        });
    });

    it('tells a role that only corrects numbers so', () => {
        show({
            entry: entry([{}], { ...locked, window: 'numbers_only' }),
            canCorrectAnyNumber: true,
        });

        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            'تقدر تصحّح أرقام الصور بس، تعديل البيانات مش من صلاحياتك.',
        );
    });

    it('has the history link only for users who may open it', () => {
        show(owner);

        expect(screen.getByTestId('entry-history')).toHaveAttribute(
            'href',
            '/activity?entry=1',
        );
    });

    it('hides each part without its permission', () => {
        show({
            canSeeMobile: false,
            canCorrectNumbers: false,
            mayAddNumbers: false,
        });

        expect(screen.queryByTestId('field-mobile')).toBeNull();
        expect(screen.queryByTestId('photo-numbers')).toBeNull();

        type(field('name'), 'سارة');
        expect(confirmSave().data).toEqual({
            version: 1,
            fields: {
                name: 'سارة',
                extra_1: 'الصف الثالث',
                extra_2: '',
                photos_expected: 1,
            },
        });
    });

    it('is shown in English', () => {
        showLanguage('en');
        show({ ...owner, entry: entry([{ printed: true }, {}]) });

        expect(screen.getByTestId('entered')).toHaveTextContent(
            'Saved today 12:10 from the "عميل" account (tablet)',
        );
        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            '(6 minutes left)',
        );
        expect(
            screen.getAllByTestId('print-status-badge')[0],
        ).toHaveTextContent('Not printed — 1 of 2 printed');
    });
});

describe('saving', () => {
    it('is off until something changes, and off again when it is put back', () => {
        show();
        expect(save()).toBeDisabled();

        type(field('name'), 'سارة');
        expect(save()).toBeEnabled();

        type(field('name'), 'يوسف أحمد');
        expect(save()).toBeDisabled();
    });

    it('goes through the review: back keeps what is typed and saves nothing', () => {
        show();
        type(field('name'), 'سارة');
        fireEvent.click(save());

        const dialog = screen.getByTestId('confirm-dialog');
        expect(within(dialog).getByTestId('confirm-name')).toHaveTextContent(
            'سارة',
        );
        fireEvent.click(screen.getByTestId('confirm-back'));

        expect(inertia.put).not.toHaveBeenCalled();
        expect(field('name')).toHaveValue('سارة');
    });

    it('sends every changed part in one save', () => {
        show({ ...owner, entry: entry([{ number: '0001' }]) });
        type(field('extra_2'), 'KG2');
        fireEvent.click(screen.getByTestId('photo-count-more'));
        type(numbers()[0], '0009');
        type(numbers()[1], '0010');
        fireEvent.click(screen.getAllByTestId('set-printed')[0]);

        expect(confirmSave().data).toEqual({
            version: 1,
            fields: {
                name: 'يوسف أحمد',
                extra_1: 'الصف الثالث',
                extra_2: 'KG2',
                mobile: '01012344821',
                photos_expected: 2,
            },
            corrected: [{ id: 1, prefix: 'IMG_', number: '0009' }],
            added: [{ prefix: 'IMG_', number: '0010' }],
            printed: [1],
        });
    });

    it('stays open with the saved entry and says so for 5 seconds', () => {
        vi.useFakeTimers();
        const update = show();
        type(field('name'), 'سارة');
        const { options } = confirmSave();

        // Its own live update may come before the answer.
        const now = entry([{}], { name: 'سارة' }, { version: 2 });
        update({ entry: now });
        expect(screen.queryByTestId('entry-changed')).toBeNull();
        act(() => {
            options.onSuccess();
            options.onFinish();
        });

        expect(screen.getByTestId('saved-message')).toHaveTextContent(
            'تم حفظ التعديلات',
        );
        expect(screen.queryByTestId('entry-changed')).toBeNull();
        expect(field('name')).toHaveValue('سارة');
        expect(save()).toBeDisabled();

        act(() => void vi.advanceTimersByTime(5000));
        expect(screen.queryByTestId('saved-message')).toBeNull();
    });

    it.each(['onHttpException', 'onNetworkError'] as const)(
        'keeps what is typed when the save fails (%s)',
        (failure) => {
            show();
            type(field('name'), 'سارة');
            const { options } = confirmSave();
            act(() => {
                expect(options[failure]()).toBe(false);
                options.onFinish();
            });

            expect(screen.getByTestId('save-failed')).toHaveTextContent(
                'البيانات متحفظتش، حاول تاني',
            );
            expect(field('name')).toHaveValue('سارة');
            expect(save()).toBeEnabled();
        },
    );

    it('does not open the review with a wrong field', () => {
        show();
        type(field('name'), '');
        fireEvent.click(save());

        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(screen.getByText('اكتب الاسم')).toBeInTheDocument();
    });

    it('puts each message of the server on its field', () => {
        show({
            ...owner,
            entry: entry([{ number: '0001' }, { number: '0002' }]),
        });
        type(numbers()[1], '0009');
        const { options } = confirmSave();
        act(() => {
            options.onError({
                'corrected.0.prefix': 'اختار البادئة',
                'fields.photos_expected': 'أقل من المضاف',
                printed: 'لسه ناقص رقم',
            });
            options.onFinish();
        });

        const slots = screen.getAllByTestId('photo-number-slot');
        expect(slots[1]).toHaveTextContent('اختار البادئة');
        expect(slots[0]).not.toHaveTextContent('اختار البادئة');
        expect(screen.getByText('أقل من المضاف')).toBeInTheDocument();
        expect(screen.getByText('لسه ناقص رقم')).toBeInTheDocument();
    });
});

describe('another change or the time in between', () => {
    it("shows someone else's version at once and drops what was typed", () => {
        const update = show();
        type(field('name'), 'سارة');
        fireEvent.click(save());
        update({ entry: entry([{}], { name: 'منى' }, { version: 2 }) });

        expect(screen.getByTestId('entry-changed')).toHaveTextContent(
            'البيانات اتغيّرت',
        );
        expect(field('name')).toHaveValue('منى');
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(save()).toBeDisabled();
    });

    it('shows a newer version that the refresh after back or forward brings', () => {
        // The page's own hooks, kept live as the real one does.
        const live: LiveProps[] = [];
        useLiveReload.mockImplementation(
            (_channel: string, _events: string[], only: string[]) => {
                live.push({ only });
            },
        );
        onTestFinished(() => {
            live.forEach(forgetReload);
            useLiveReload.mockReset();
        });
        const update = show();
        live.forEach(keepLive);
        onNavigate?.({ detail: { type: 'history' } });

        // It asks for the entry, and the screen stays as it is meanwhile.
        expect(inertia.visit).toHaveBeenCalledExactlyOnceWith(
            window.location.href,
            expect.objectContaining({
                only: expect.arrayContaining(['entry']) as string[],
                preserveState: true,
            }),
        );
        expect(screen.queryByTestId('entry-changed')).toBeNull();

        update({ entry: entry([{}], { name: 'منى' }, { version: 2 }) });
        expect(screen.getByTestId('entry-changed')).toHaveTextContent(
            'البيانات اتغيّرت',
        );
        expect(field('name')).toHaveValue('منى');
    });

    it('keeps what is typed when the same version comes again', () => {
        const update = show();
        type(field('name'), 'سارة');
        update({ entry: entry(), photoNumbersToday: [] });

        expect(field('name')).toHaveValue('سارة');
        expect(screen.queryByTestId('entry-changed')).toBeNull();
    });

    it('shows the latest version when the save was refused for it', () => {
        const update = show();
        type(field('name'), 'سارة');
        const { options } = confirmSave();
        update({ entry: entry([{}], { name: 'منى' }, { version: 2 }) });
        act(() => {
            options.onError({ changed: 'x' });
            options.onFinish();
        });

        expect(screen.getByTestId('entry-changed')).toBeInTheDocument();
        expect(field('name')).toHaveValue('منى');
    });

    it('locks the fields when the time ran out before the save', () => {
        const update = show();
        type(field('name'), 'سارة');
        const { options } = confirmSave();
        update({ entry: entry([{ canCorrect: false }], locked) });
        act(() => {
            options.onError({ time_over: 'x' });
            options.onFinish();
        });

        expect(field('name')).toBeDisabled();
        expect(field('name')).toHaveValue('يوسف أحمد');
        expect(screen.getByTestId('edit-window')).toHaveTextContent(
            'التعديل دلوقتي لصاحب الاستوديو بس.',
        );
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(screen.queryByTestId('entry-changed')).toBeNull();
    });

    it("follows its own entry, today's numbers and the prefixes", () => {
        show();

        expect(useLiveReload).toHaveBeenCalledWith(
            'entries',
            ['.entry.updated', '.photo_number.added', '.print_status.changed'],
            ['entry'],
            0,
            1,
        );
        expect(useLiveReload).toHaveBeenCalledWith(
            'entries',
            ['.entry.created', '.photo_number.added', '.entry.updated'],
            ['photoNumbersToday'],
        );
        expect(useLiveReload).toHaveBeenCalledWith(
            'settings',
            ['.prefixes.changed'],
            ['prefixes'],
        );
    });

    it('follows only its entry without "Add photo number"', () => {
        show({ mayAddNumbers: false });

        expect(
            useLiveReload.mock.calls.map(([, , only]) => only as string[]),
        ).toEqual([['entry']]);
    });
});

describe('the photo numbers', () => {
    it('refuses an emptied number', () => {
        show();
        type(numbers()[0], '');

        expect(
            screen.getByText('اكتب الرقم الصح، الرقم مبيتشالش'),
        ).toBeInTheDocument();
        fireEvent.click(save());
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
    });

    it('warns only under a changed number used today', () => {
        show({ entry: entry([{ number: '0482' }, { number: '0001' }]) });
        type(numbers()[1], '0479');

        expect(screen.getAllByTestId('duplicate-warning')).toHaveLength(1);
        expect(screen.getByTestId('duplicate-warning')).toHaveTextContent(
            'IMG_0479',
        );
        expect(confirmSave().data).toMatchObject({
            corrected: [{ id: 2, number: '0479' }],
        });
    });

    it('is corrected also when the data left as it was breaks a rule', () => {
        show({ entry: entry([{}], { ...locked, name: 'Old Name' }) });
        type(numbers()[0], '0009');

        expect(confirmSave().data).toEqual({
            version: 1,
            corrected: [{ id: 1, prefix: 'IMG_', number: '0009' }],
        });
    });

    it('leaves a missing number for later', () => {
        show({ entry: entry([{}], {}, { expected: 3 }) });
        expect(numbers()).toHaveLength(3);

        type(numbers()[2], '0500');
        expect(confirmSave().data).toEqual({
            version: 1,
            added: [{ prefix: 'IMG_', number: '0500' }],
        });
    });

    it('keeps a removed prefix for the number saved with it only', () => {
        const saved = entry([{ number: '0001' }, { number: '0002' }]);
        saved.photoNumbers[0].prefix = 'OLD_';
        show({ entry: saved });
        const [first, second] = screen.getAllByTestId('photo-number-prefix');
        const options = (trigger: HTMLElement) => {
            fireEvent.keyDown(trigger, { key: 'ArrowDown' });
            const names = screen
                .getAllByRole('option')
                .map((option) => option.textContent);
            fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });

            return names;
        };

        expect(first).toHaveTextContent('OLD_');
        expect(options(first)).toEqual(['OLD_', 'IMG_', 'DSC_']);
        expect(options(second)).toEqual(['IMG_', 'DSC_']);
        expect(save()).toBeDisabled();
    });
});

describe('the number of photos and the print status', () => {
    it('never goes below the saved numbers', () => {
        show({
            entry: entry(
                [{ number: '1' }, { number: '2' }],
                {},
                { expected: 3 },
            ),
        });
        const less = screen.getByTestId('photo-count-less');

        expect(screen.getByTestId('photo-count')).toHaveTextContent(
            'مينفعش يقل عن عدد أرقام الصور المضافة (2).',
        );
        fireEvent.click(less);
        expect(screen.getByTestId('photo-count-value')).toHaveTextContent('2');
        expect(less).toBeDisabled();
    });

    it('changes one photo of several', () => {
        show({
            ...owner,
            entry: entry([
                { number: '0001', printed: true },
                { number: '0002' },
                { number: '0003' },
            ]),
        });
        expect(screen.getByTestId('print-status-badge')).toHaveTextContent(
            'لم تُطبع — طُبع 1 من 3',
        );

        fireEvent.click(screen.getAllByTestId('set-printed')[2]);
        expect(confirmSave().data).toEqual({ version: 1, printed: [1, 3] });
    });

    it('only sets back while a number is missing, unless this save adds it', () => {
        show({
            ...owner,
            entry: entry(
                [{ number: '0001', printed: true }, { number: '0002' }],
                {},
                { expected: 3 },
            ),
        });
        const mark = () => screen.getAllByTestId('set-printed');

        expect(mark()[0]).toBeEnabled();
        expect(mark()[1]).toBeDisabled();
        expect(screen.getAllByTestId('set-not-printed')[0]).toBeEnabled();

        type(numbers()[2], '0003');
        expect(mark()[1]).toBeEnabled();
    });

    it('gives a number just typed its own control, saved with it (T-062)', () => {
        show({
            ...owner,
            entry: entry([{ number: '0001' }], {}, { expected: 3 }),
        });
        const mark = () => screen.getAllByTestId('set-printed');

        type(numbers()[1], '0002');
        expect(mark()).toHaveLength(2);
        expect(screen.getByTestId('print-statuses')).toHaveTextContent(
            'IMG_0002',
        );
        mark().forEach((button) => expect(button).toBeDisabled());

        type(numbers()[2], '0003');
        expect(mark()).toHaveLength(3);
        fireEvent.click(mark()[0]);
        fireEvent.click(mark()[2]);

        expect(confirmSave().data).toEqual({
            version: 1,
            added: [
                { prefix: 'IMG_', number: '0002' },
                { prefix: 'IMG_', number: '0003', printed: true },
            ],
            printed: [1],
        });
    });

    it('drops the control and its choice when the number is emptied', () => {
        show({ ...owner, entry: entry([], {}, { expected: 1 }) });
        expect(screen.queryByTestId('print-statuses')).toBeNull();

        type(numbers()[0], '0001');
        fireEvent.click(screen.getByTestId('set-printed'));
        type(numbers()[0], '');
        expect(screen.queryByTestId('print-statuses')).toBeNull();

        type(numbers()[0], '0002');
        expect(confirmSave().data).toEqual({
            version: 1,
            added: [{ prefix: 'IMG_', number: '0002' }],
        });
    });

    it('gives a typed number no control without the permission', () => {
        show({ entry: entry([], {}, { expected: 1 }) });
        type(numbers()[0], '0001');

        expect(screen.queryByTestId('print-statuses')).toBeNull();
    });
});

describe('going back', () => {
    const back = () => fireEvent.click(screen.getByTestId('back'));

    it('returns at once when nothing changed', () => {
        show();
        back();

        expect(inertia.visit).toHaveBeenCalledWith('/search?photo_number=45');
    });

    it('asks first when something is not saved', () => {
        show();
        type(field('name'), 'سارة');
        back();
        expect(inertia.visit).not.toHaveBeenCalled();
        expect(screen.getByTestId('leave-dialog')).toHaveTextContent(
            'فيه تغييرات متحفظتش',
        );

        fireEvent.click(screen.getByTestId('leave-stay'));
        expect(screen.queryByTestId('leave-dialog')).toBeNull();
        expect(field('name')).toHaveValue('سارة');

        back();
        fireEvent.click(screen.getByTestId('leave-go'));
        expect(inertia.visit).toHaveBeenCalledWith('/search?photo_number=45');
    });
});
