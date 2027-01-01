import { act, fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { currentLanguage, showLanguage } from '@/lib/i18n';
import CreateEntry from '@/pages/entries/create';

/*
 * The customer form on the tablet and the staff PC (T-010; PRD 01 D1-2 –
 * D1-38; PRD 02 D2-3, D2-49, D2-50).
 */

type VisitOptions = {
    onSuccess?: () => void;
    onError?: (errors: Record<string, string>) => void;
    onHttpException?: () => boolean | void;
    onNetworkError?: () => boolean | void;
    onFinish?: (visit?: object) => void;
};

const inertia = vi.hoisted(() => ({
    tablet: false,
    post: vi.fn(),
    reload: vi.fn(),
}));

const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router: { post: inertia.post, reload: inertia.reload, on: vi.fn() },
    usePage: () => ({
        url: '/entries/create',
        props: { errors: {}, navigation: { tablet: inertia.tablet } },
    }),
}));

const prefixes = [
    { id: 1, value: 'IMG_', isDefault: true },
    { id: 2, value: 'DSC_', isDefault: false },
];

function renderTablet() {
    inertia.tablet = true;

    return render(
        <CreateEntry
            canAddPhotoNumbers={false}
            prefixes={[]}
            photoNumbersToday={[]}
        />,
    );
}

function renderStaff(
    canAddPhotoNumbers = true,
    photoNumbersToday: string[] = [],
) {
    inertia.tablet = false;

    return render(
        <CreateEntry
            canAddPhotoNumbers={canAddPhotoNumbers}
            prefixes={canAddPhotoNumbers ? prefixes : []}
            photoNumbersToday={photoNumbersToday}
        />,
    );
}

const fields = (field: string) => screen.getAllByTestId(`field-${field}`);

function type(element: HTMLElement, value: string): void {
    fireEvent.change(element, { target: { value } });
}

/** The options of the last save request. */
function lastVisit(): { data: Record<string, unknown>; options: VisitOptions } {
    const call = inertia.post.mock.calls.at(-1);

    expect(call).toBeDefined();

    return {
        data: call?.[1] as Record<string, unknown>,
        options: call?.[2] as VisitOptions,
    };
}

describe('customer form', () => {
    beforeEach(() => {
        showLanguage('ar');
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('shows the tablet form: title, banner, count and the four fields, no photo number', () => {
        renderTablet();

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
            'بيانات الصورة',
        );
        expect(screen.getByTestId('check-banner')).toHaveTextContent(
            'برجاء التأكد من صحة البيانات المدخلة',
        );
        expect(screen.getByTestId('photo-count-value')).toHaveTextContent('1');
        expect(screen.getByTestId('photo-count-less')).toBeDisabled();
        expect(screen.queryByTestId('caption-mode')).toBeNull();
        expect(fields('name')).toHaveLength(1);
        expect(fields('extra_1')[0]).toHaveAttribute(
            'placeholder',
            'إضافة معلومة إضافية',
        );
        expect(fields('mobile')[0]).toHaveAttribute('dir', 'ltr');
        expect(screen.queryByTestId('photo-numbers')).toBeNull();
        // "عميل" joins no live channel.
        expect(useLiveReload).not.toHaveBeenCalled();
    });

    it('shows the messages as the data is typed and blocks the save', () => {
        renderTablet();

        type(fields('name')[0], 'Youssef');
        type(fields('extra_1')[0], 'الصف ٣');
        type(fields('mobile')[0], '0101234');

        expect(screen.getByText(/الاسم بالحروف العربي/)).toBeVisible();
        expect(screen.getByText('اكتب الأرقام بالإنجليزي (0–9)')).toBeVisible();
        expect(fields('name')[0]).toHaveAttribute('aria-invalid', 'true');

        fireEvent.click(screen.getByTestId('save'));

        expect(screen.getByText(/رقم موبايل مصري/)).toBeVisible();
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(inertia.post).not.toHaveBeenCalled();
    });

    it('asks for the name on save', () => {
        renderTablet();

        expect(screen.queryByText('اكتب الاسم')).toBeNull();
        fireEvent.click(screen.getByTestId('save'));

        expect(screen.getByText('اكتب الاسم')).toBeVisible();
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
    });

    it('opens the modal on save; back to edit keeps the data and sends nothing', () => {
        renderTablet();

        type(fields('name')[0], 'يوسف أحمد');
        type(fields('mobile')[0], '01012344821');
        fireEvent.click(screen.getByTestId('save'));

        const dialog = screen.getByTestId('confirm-dialog');
        expect(within(dialog).getByTestId('confirm-name')).toHaveTextContent(
            'يوسف أحمد',
        );
        expect(within(dialog).queryByTestId('confirm-extra_1')).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: 'رجوع للتعديل' }));

        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(fields('name')[0]).toHaveValue('يوسف أحمد');
        expect(fields('mobile')[0]).toHaveValue('01012344821');
        expect(inertia.post).not.toHaveBeenCalled();
    });

    it('saves on confirm, clears the form, thanks the customer for 5 seconds and goes back to Arabic', () => {
        vi.useFakeTimers();
        renderTablet();
        act(() => showLanguage('en'));

        type(fields('name')[0], 'يوسف أحمد');
        type(fields('extra_1')[0], 'KG2');
        fireEvent.click(screen.getByTestId('save'));
        fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

        const { data, options } = lastVisit();
        expect(inertia.post.mock.calls[0][0]).toBe('/entries');
        expect(data).toEqual({
            photos: 1,
            mode: 'same',
            captions: [
                {
                    name: 'يوسف أحمد',
                    mobile: '',
                    extra_1: 'KG2',
                    extra_2: '',
                    photo_numbers: [],
                },
            ],
        });

        act(() => options.onSuccess?.());

        expect(fields('name')[0]).toHaveValue('');
        expect(fields('extra_1')[0]).toHaveValue('');
        expect(currentLanguage()).toBe('ar');
        // The message stays in the customer's language (D1-20).
        expect(screen.getByTestId('saved-message')).toHaveTextContent(
            'Thank you, please go to the photographer.',
        );

        act(() => {
            vi.advanceTimersByTime(4900);
        });
        expect(screen.getByTestId('saved-message')).toBeInTheDocument();
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(screen.queryByTestId('saved-message')).toBeNull();
    });

    it('clears everything and goes back to Arabic on cancel', () => {
        renderTablet();
        act(() => showLanguage('en'));

        fireEvent.click(screen.getByTestId('photo-count-more'));
        type(fields('name')[0], 'يوسف');
        fireEvent.click(screen.getByTestId('cancel'));

        expect(fields('name')[0]).toHaveValue('');
        expect(screen.getByTestId('photo-count-value')).toHaveTextContent('1');
        expect(currentLanguage()).toBe('ar');
        expect(inertia.post).not.toHaveBeenCalled();
    });

    it('keeps the data and says so when the save fails', () => {
        renderTablet();

        type(fields('name')[0], 'يوسف');
        fireEvent.click(screen.getByTestId('save'));
        fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

        let handled: boolean | void = true;
        act(() => {
            handled = lastVisit().options.onHttpException?.();
        });

        // Handled by the page, not Inertia's error screen.
        expect(handled).toBe(false);
        expect(screen.getByTestId('save-failed')).toHaveTextContent(
            'البيانات متحفظتش، حاول تاني',
        );
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(fields('name')[0]).toHaveValue('يوسف');

        act(() => {
            lastVisit().options.onNetworkError?.();
        });
        expect(screen.getByTestId('save-failed')).toBeVisible();

        // The alert goes on the next save.
        fireEvent.click(screen.getByTestId('save'));
        expect(screen.queryByTestId('save-failed')).toBeNull();
    });

    it("shows the server's messages under the fields", () => {
        renderTablet();

        type(fields('name')[0], 'يوسف');
        fireEvent.click(screen.getByTestId('save'));
        fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

        act(() =>
            lastVisit().options.onError?.({
                'captions.0.name': 'رسالة من السيرفر',
            }),
        );

        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        expect(screen.getByText('رسالة من السيرفر')).toBeVisible();
    });

    it('shows a set of fields per photo with a different caption, the first mobile filled in', () => {
        renderTablet();

        fireEvent.click(screen.getByTestId('photo-count-more'));
        fireEvent.click(screen.getByTestId('photo-count-more'));
        expect(screen.getByTestId('photo-count-value')).toHaveTextContent('3');
        // The same caption for all is the start.
        expect(fields('name')).toHaveLength(1);

        fireEvent.click(screen.getByTestId('caption-mode-different'));

        const cards = screen.getAllByTestId('caption');
        expect(cards).toHaveLength(3);
        expect(cards[2]).toHaveTextContent('الصورة 3');

        type(fields('mobile')[0], '01012344821');
        expect(fields('mobile')[1]).toHaveValue('01012344821');
        expect(fields('mobile')[2]).toHaveValue('01012344821');

        type(fields('mobile')[2], '01112345678');
        type(fields('mobile')[0], '01212345678');
        expect(fields('mobile')[1]).toHaveValue('01212345678');
        expect(fields('mobile')[2]).toHaveValue('01112345678');

        type(fields('name')[0], 'يوسف');
        type(fields('name')[1], 'مريم');
        type(fields('name')[2], 'عمر');
        fireEvent.click(screen.getByTestId('save'));

        expect(screen.getAllByTestId('confirm-block')).toHaveLength(3);
        fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

        const { data } = lastVisit();
        expect(data.photos).toBe(3);
        expect(data.mode).toBe('different');
        expect(
            (data.captions as { name: string; mobile: string }[]).map(
                ({ name, mobile }) => [name, mobile],
            ),
        ).toEqual([
            ['يوسف', '01212345678'],
            ['مريم', '01212345678'],
            ['عمر', '01112345678'],
        ]);
    });

    it("keeps following photo 1's mobile after another field of the photo is typed", () => {
        renderTablet();

        fireEvent.click(screen.getByTestId('photo-count-more'));
        fireEvent.click(screen.getByTestId('caption-mode-different'));
        type(fields('mobile')[0], '01012344821');
        type(fields('name')[0], 'يوسف');
        type(fields('name')[1], 'مريم');

        // Corrected after photo 2's name was typed (D1-28).
        type(fields('mobile')[0], '01112345678');
        expect(fields('mobile')[1]).toHaveValue('01112345678');

        fireEvent.click(screen.getByTestId('save'));
        fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

        expect(
            (lastVisit().data.captions as { mobile: string }[]).map(
                ({ mobile }) => mobile,
            ),
        ).toEqual(['01112345678', '01112345678']);
    });

    it('cannot go back to edit while the save runs', () => {
        renderTablet();

        type(fields('name')[0], 'يوسف');
        fireEvent.click(screen.getByTestId('save'));
        fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

        expect(screen.getByTestId('confirm-back')).toBeDisabled();
        fireEvent.keyDown(screen.getByTestId('confirm-dialog'), {
            key: 'Escape',
        });
        expect(screen.getByTestId('confirm-dialog')).toBeVisible();

        act(() => {
            lastVisit().options.onSuccess?.();
            lastVisit().options.onFinish?.();
        });
        expect(screen.queryByTestId('confirm-dialog')).toBeNull();
    });

    describe('staff PC', () => {
        it('shows one photo number field per photo, on the default prefix', () => {
            renderStaff();

            expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
                'إدخال بيانات عميل',
            );
            expect(
                screen.getByText(/لو العميل اتصوّر خلاص، ضيف رقم الصورة/),
            ).toBeVisible();
            expect(screen.getAllByTestId('photo-number-slot')).toHaveLength(1);
            expect(screen.getByTestId('photo-number-prefix')).toHaveTextContent(
                'IMG_',
            );
            // Read left to right on the Arabic page too: "IMG_", not "_IMG".
            expect(screen.getByTestId('photo-number-prefix')).toHaveAttribute(
                'dir',
                'ltr',
            );

            fireEvent.click(screen.getByTestId('photo-count-more'));
            expect(screen.getAllByTestId('photo-number-slot')).toHaveLength(2);
            expect(screen.getByText('رقم الصورة 2')).toBeVisible();
        });

        it("keeps the prefixes and today's numbers live", () => {
            renderStaff();

            expect(useLiveReload).toHaveBeenCalledWith(
                'settings',
                ['.prefixes.changed'],
                ['prefixes'],
            );
            expect(useLiveReload).toHaveBeenCalledWith(
                'entries',
                ['.entry.created', '.photo_number.added', '.entry.updated'],
                ['photoNumbersToday'],
            );
        });

        it("reloads today's numbers when a new Cairo day starts", async () => {
            vi.useFakeTimers();
            // 23:58 in Cairo (UTC+2 in winter).
            vi.setSystemTime(new Date('2026-12-25T21:58:00Z'));
            renderStaff(true, ['IMG_0482']);

            await act(() => vi.advanceTimersByTimeAsync(60_000));
            expect(inertia.reload).not.toHaveBeenCalled();

            await act(() => vi.advanceTimersByTimeAsync(2 * 60_000));
            expect(inertia.reload).toHaveBeenCalledOnce();
            const options = inertia.reload.mock.calls[0][0] as VisitOptions;
            expect(options).toMatchObject({
                only: ['photoNumbersToday'],
                async: true,
                headers: { 'X-Live-Update': '1' },
            });

            // Once a day.
            await act(async () => {
                options.onSuccess?.();
                options.onFinish?.({});
                await vi.advanceTimersByTimeAsync(5 * 60_000);
            });
            expect(inertia.reload).toHaveBeenCalledOnce();
        });

        it('hides the photo number part without "Add photo number"', () => {
            renderStaff(false);

            expect(screen.queryByTestId('photo-numbers')).toBeNull();
            expect(screen.getByText('سجّل بيانات العميل.')).toBeVisible();
            expect(useLiveReload).not.toHaveBeenCalled();
        });

        it('warns about a number used today, or twice in the form, and still saves', () => {
            renderStaff(true, ['IMG_0482']);

            type(screen.getAllByTestId('photo-number-number')[0], '0482');
            expect(screen.getByTestId('duplicate-warning')).toHaveTextContent(
                'الرقم IMG_0482 اتستخدم النهاردة قبل كده. تأكد منه، وتقدر تحفظ عادي.',
            );

            fireEvent.click(screen.getByTestId('photo-count-more'));
            type(screen.getAllByTestId('photo-number-number')[0], '0500');
            type(screen.getAllByTestId('photo-number-number')[1], '0500');
            expect(screen.getAllByTestId('duplicate-warning')).toHaveLength(2);

            type(fields('name')[0], 'يوسف');
            fireEvent.click(screen.getByTestId('save'));
            expect(screen.getByTestId('confirm-dialog')).toBeVisible();
        });

        it('refuses a number part that is not English digits', () => {
            renderStaff();

            type(fields('name')[0], 'يوسف');
            type(screen.getByTestId('photo-number-number'), '٠٤٨٢');

            expect(
                screen.getByText('اكتب الأرقام بالإنجليزي (0–9)'),
            ).toBeVisible();
            expect(screen.queryByTestId('duplicate-warning')).toBeNull();

            fireEvent.click(screen.getByTestId('save'));
            expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        });

        it('asks for a prefix when there is no default', () => {
            inertia.tablet = false;
            render(
                <CreateEntry
                    canAddPhotoNumbers
                    prefixes={[{ id: 2, value: 'DSC_', isDefault: false }]}
                    photoNumbersToday={[]}
                />,
            );

            type(screen.getByTestId('photo-number-number'), '0482');

            expect(screen.getByText('اختار البادئة')).toBeVisible();
            expect(screen.getByTestId('photo-number-prefix')).toHaveAttribute(
                'aria-invalid',
                'true',
            );
        });

        it('asks for a prefix again when the chosen one is removed in Settings', () => {
            inertia.tablet = false;
            const view = render(
                <CreateEntry
                    canAddPhotoNumbers
                    prefixes={prefixes}
                    photoNumbersToday={[]}
                />,
            );

            type(fields('name')[0], 'يوسف');
            type(screen.getByTestId('photo-number-number'), '0482');
            expect(screen.queryByText('اختار البادئة')).toBeNull();

            // The live update brings the list without "IMG_".
            view.rerender(
                <CreateEntry
                    canAddPhotoNumbers
                    prefixes={[{ id: 2, value: 'DSC_', isDefault: false }]}
                    photoNumbersToday={[]}
                />,
            );

            expect(screen.getByText('اختار البادئة')).toBeVisible();
            expect(screen.getByTestId('photo-number-prefix')).toHaveAttribute(
                'aria-invalid',
                'true',
            );
            fireEvent.click(screen.getByTestId('save'));
            expect(screen.queryByTestId('confirm-dialog')).toBeNull();
        });

        it('shows what the server refused under the photo number it belongs to', () => {
            renderStaff();

            fireEvent.click(screen.getByTestId('photo-count-more'));
            type(fields('name')[0], 'يوسف');
            // Only the second field is typed: it is sent first.
            type(screen.getAllByTestId('photo-number-number')[1], '0482');
            fireEvent.click(screen.getByTestId('save'));
            fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

            act(() =>
                lastVisit().options.onError?.({
                    'captions.0.photo_numbers.0.prefix': 'اختار البادئة',
                }),
            );

            const slots = screen.getAllByTestId('photo-number-slot');
            expect(screen.queryByTestId('confirm-dialog')).toBeNull();
            expect(within(slots[0]).queryByText('اختار البادئة')).toBeNull();
            expect(within(slots[1]).getByText('اختار البادئة')).toBeVisible();
            expect(
                within(slots[1]).getByTestId('photo-number-prefix'),
            ).toHaveAttribute('aria-invalid', 'true');

            // Typing again clears it.
            type(screen.getAllByTestId('photo-number-number')[1], '0483');
            expect(screen.queryByText('اختار البادئة')).toBeNull();
        });

        it('sends only the typed numbers, and thanks alone only when every photo has one', () => {
            renderStaff();

            fireEvent.click(screen.getByTestId('photo-count-more'));
            type(fields('name')[0], 'يوسف');
            type(screen.getAllByTestId('photo-number-number')[0], '0045');
            fireEvent.click(screen.getByTestId('save'));
            fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));

            const first = lastVisit();
            expect(first.data.captions).toEqual([
                {
                    name: 'يوسف',
                    mobile: '',
                    extra_1: '',
                    extra_2: '',
                    photo_numbers: [{ prefix: 'IMG_', number: '0045' }],
                },
            ]);
            act(() => {
                first.options.onSuccess?.();
                first.options.onFinish?.();
            });
            expect(screen.getByTestId('saved-message')).toHaveTextContent(
                'شكرًا لك، اتفضل للمصور',
            );

            type(fields('name')[0], 'مريم');
            type(screen.getByTestId('photo-number-number'), '0046');
            fireEvent.click(screen.getByTestId('save'));
            fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));
            expect(inertia.post).toHaveBeenCalledTimes(2);
            act(() => lastVisit().options.onSuccess?.());

            expect(screen.getByTestId('saved-message').textContent).toBe(
                'شكرًا لك',
            );
        });
    });
});
