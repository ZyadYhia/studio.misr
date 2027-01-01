import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import ActivityHistory from '@/pages/activity/index';

type Row = App.DataTransferObjects.Output.ActivityRowData;
type Page = App.DataTransferObjects.Output.ActivityPageData;
type Filters = App.DataTransferObjects.Output.ActivityFiltersData;

const router = vi.hoisted(() => ({ get: vi.fn() }));
const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router,
    usePage: () => ({ url: '/activity', props: {} }),
}));

function row(overrides: Partial<Row> = {}): Row {
    return {
        id: 1,
        action: 'account.disabled',
        group: 'accounts',
        date: '2026-12-17',
        time: '12:02',
        isToday: true,
        userName: 'محمود سامي',
        role: 'studio_owner',
        account: 'mahmoud',
        ip: '192.168.1.10',
        userAgent: 'Mozilla/5.0 Chrome/131',
        subjectName: 'كريم عادل',
        subjectRole: null,
        subjectLabel: null,
        photoNumbers: [],
        changes: [
            { field: 'is_active', old: 'true', new: 'false', hidden: false },
        ],
        ...overrides,
    };
}

function page(rows: Row[], overrides: Partial<Page> = {}): Page {
    return {
        rows,
        page: 1,
        from: rows.length > 0 ? 1 : 0,
        to: rows.length,
        total: rows.length,
        hasPrevious: false,
        hasNext: false,
        ...overrides,
    };
}

const filters: Filters = {
    user: null,
    group: null,
    from: null,
    to: null,
    photoNumber: null,
    entry: null,
    sort: 'newest',
    error: null,
};

function renderHistory(rows: Row[], extra: Partial<Page> = {}) {
    return render(
        <ActivityHistory
            activities={page(rows, extra)}
            filters={filters}
            users={[{ id: 3, name: 'كريم عادل' }]}
            entry={null}
        />,
    );
}

describe('ActivityHistory', () => {
    beforeEach(() => {
        showLanguage('ar');
        router.get.mockClear();
        useLiveReload.mockClear();
    });

    it('shows a row in Arabic, right to left', () => {
        renderHistory([row()]);

        expect(document.documentElement).toHaveAttribute('dir', 'rtl');
        const tableRow = screen.getByTestId('activity-1');

        expect(within(tableRow).getByText('12:02')).toBeInTheDocument();
        expect(within(tableRow).getByText('النهاردة')).toBeInTheDocument();
        expect(within(tableRow).getByText('محمود سامي')).toBeInTheDocument();
        expect(within(tableRow).getByText('صاحب الاستوديو')).toBeInTheDocument();
        expect(
            within(tableRow).getByTestId('activity-action'),
        ).toHaveTextContent('إيقاف حساب');
        expect(within(tableRow).getByText('كريم عادل')).toBeInTheDocument();
        expect(within(tableRow).getByText('mahmoud')).toBeInTheDocument();
        expect(within(tableRow).getByText('192.168.1.10')).toBeInTheDocument();
        expect(screen.getByTestId('activity-paging')).toHaveTextContent(
            'عرض 1–1 من 1',
        );
    });

    it('shows a row in English, left to right, with the date for an older day', () => {
        showLanguage('en');
        renderHistory([row({ isToday: false, date: '2026-12-16' })]);

        expect(document.documentElement).toHaveAttribute('dir', 'ltr');
        const tableRow = screen.getByTestId('activity-1');

        expect(within(tableRow).getByText('2026-12-16')).toBeInTheDocument();
        expect(within(tableRow).getByText('Studio owner')).toBeInTheDocument();
        expect(
            within(tableRow).getByTestId('activity-action'),
        ).toHaveTextContent('Account disabled');
    });

    it('opens the details with old and new values, translated where fixed', () => {
        renderHistory([row()]);

        fireEvent.click(screen.getByTestId('activity-details-button'));

        const details = screen.getByTestId('activity-details');
        const change = within(details).getByTestId('change-is_active');

        expect(change).toHaveTextContent('الحالة');
        expect(within(change).getByTestId('change-old')).toHaveTextContent(
            'نشط',
        );
        expect(within(change).getByTestId('change-new')).toHaveTextContent(
            'موقوف',
        );
        // The small arrow of the design between the two (T-049).
        expect(change.querySelector('svg')).toHaveClass('lucide-chevron-right');
        expect(
            within(details).getByText('Mozilla/5.0 Chrome/131'),
        ).toBeInTheDocument();
        expect(
            within(details).getByText('محمود سامي (صاحب الاستوديو)'),
        ).toBeInTheDocument();

        fireEvent.click(screen.getByTestId('activity-details-close'));
        expect(screen.queryByTestId('activity-details')).toBeNull();
    });

    it.each([
        ['ar', 'حالة الطباعة', 'لم تُطبع', 'تمت الطباعة', 'IMG_0471، IMG_0472'],
        ['en', 'Print status', 'Not printed', 'Printed', 'IMG_0471, IMG_0472'],
    ] as const)(
        'shows a print status change with its photo numbers in %s',
        (language, field, before, after, numbers) => {
            showLanguage(language);
            renderHistory([
                row({
                    action: 'entry.printed',
                    group: 'marked_printed',
                    changes: [
                        {
                            field: 'print_status',
                            old: 'not_printed',
                            new: 'printed',
                            hidden: false,
                        },
                        {
                            field: 'photo_numbers',
                            old: null,
                            new: '["IMG_0471","IMG_0472"]',
                            hidden: false,
                        },
                    ],
                }),
            ]);
            fireEvent.click(screen.getByTestId('activity-details-button'));

            const status = screen.getByTestId('change-print_status');
            expect(status).toHaveTextContent(field);
            expect(within(status).getByTestId('change-old')).toHaveTextContent(
                before,
            );
            expect(within(status).getByTestId('change-new')).toHaveTextContent(
                after,
            );
            const photos = screen.getByTestId('change-photo_numbers');
            expect(within(photos).getByTestId('change-old')).toHaveTextContent(
                '—',
            );
            expect(within(photos).getByTestId('change-new')).toHaveTextContent(
                numbers,
            );
        },
    );

    it('shows free text as stored and — for a missing side', () => {
        showLanguage('en');
        renderHistory([
            row({
                action: 'entry.edited',
                group: 'entry_edited',
                subjectName: 'يوسف أحمد',
                photoNumbers: ['IMG_0482'],
                changes: [
                    {
                        field: 'extra_1',
                        old: 'مواليد 2007',
                        new: 'مواليد 2008',
                        hidden: false,
                    },
                    { field: 'name', old: null, new: 'حسام', hidden: false },
                ],
            }),
        ]);

        expect(screen.getByText('IMG_0482')).toBeInTheDocument();
        fireEvent.click(screen.getByTestId('activity-details-button'));

        const extra = screen.getByTestId('change-extra_1');
        expect(within(extra).getByTestId('change-old')).toHaveTextContent(
            'مواليد 2007',
        );
        expect(
            within(screen.getByTestId('change-name')).getByTestId('change-old'),
        ).toHaveTextContent('—');
    });

    it.each([
        ['ar', 'رقم الموبايل', 'مخفي'],
        ['en', 'Mobile number', 'Hidden'],
    ] as const)(
        'says a mobile changed without its values when it is hidden, in %s (D3-61)',
        (language, field, text) => {
            showLanguage(language);
            renderHistory([
                row({
                    action: 'entry.edited',
                    group: 'entry_edited',
                    changes: [
                        {
                            field: 'extra_1',
                            old: 'مواليد 2007',
                            new: 'مواليد 2008',
                            hidden: false,
                        },
                        { field: 'mobile', old: null, new: null, hidden: true },
                    ],
                }),
            ]);
            fireEvent.click(screen.getByTestId('activity-details-button'));

            const mobile = screen.getByTestId('change-mobile');
            expect(mobile).toHaveTextContent(field);
            expect(
                within(mobile).getByTestId('change-hidden'),
            ).toHaveTextContent(text);
            expect(within(mobile).queryByTestId('change-old')).toBeNull();
            expect(within(mobile).queryByTestId('change-new')).toBeNull();
            expect(
                within(screen.getByTestId('change-extra_1')).getByTestId(
                    'change-new',
                ),
            ).toHaveTextContent('مواليد 2008');
        },
    );

    it('does not say nothing changed when only a hidden mobile did', () => {
        renderHistory([
            row({
                action: 'entry.edited',
                group: 'entry_edited',
                changes: [
                    { field: 'mobile', old: null, new: null, hidden: true },
                ],
            }),
        ]);
        fireEvent.click(screen.getByTestId('activity-details-button'));

        const details = screen.getByTestId('activity-details');
        expect(details).toHaveTextContent('مخفي');
        expect(details).not.toHaveTextContent('مفيش قيم اتغيرت في الإجراء ده.');
    });

    it('shows a mobile with its old and new values to a user who may see it', () => {
        renderHistory([
            row({
                action: 'entry.edited',
                group: 'entry_edited',
                changes: [
                    {
                        field: 'mobile',
                        old: '01012344821',
                        new: '01155667710',
                        hidden: false,
                    },
                ],
            }),
        ]);
        fireEvent.click(screen.getByTestId('activity-details-button'));

        const mobile = screen.getByTestId('change-mobile');
        expect(within(mobile).getByTestId('change-old')).toHaveTextContent(
            '01012344821',
        );
        expect(within(mobile).getByTestId('change-new')).toHaveTextContent(
            '01155667710',
        );
        expect(within(mobile).queryByTestId('change-hidden')).toBeNull();
    });

    it('shows the same photo number twice without a console error (T-048)', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});

        renderHistory([row({ photoNumbers: ['IMG_1701', 'IMG_1701'] })]);

        expect(screen.getAllByText('IMG_1701')).toHaveLength(2);
        expect(error).not.toHaveBeenCalled();
        error.mockRestore();
    });

    it('shows «النظام» and a fixed subject for rows with no user', () => {
        renderHistory([
            row({
                action: 'backup.upload_failed',
                group: 'backup_failed',
                userName: null,
                role: null,
                account: null,
                subjectName: null,
                subjectLabel: 'google_drive_upload',
                changes: [],
            }),
        ]);

        const tableRow = screen.getByTestId('activity-1');

        expect(within(tableRow).getByText('النظام')).toBeInTheDocument();
        expect(within(tableRow).getByText('تلقائي')).toBeInTheDocument();
        expect(
            within(tableRow).getByText('الرفع إلى Google Drive'),
        ).toBeInTheDocument();
        expect(within(tableRow).getByTestId('activity-action')).toHaveClass(
            'bg-status-failed-backup',
        );

        fireEvent.click(screen.getByTestId('activity-details-button'));
        expect(
            screen.getByText('مفيش قيم اتغيرت في الإجراء ده.'),
        ).toBeInTheDocument();
    });

    it('shows the empty line when nothing matches', () => {
        renderHistory([]);

        expect(screen.getByTestId('activity-empty')).toHaveTextContent(
            'مفيش نشاط بالفلاتر دي.',
        );
        expect(screen.getByTestId('activity-paging')).toHaveTextContent(
            'عرض 0 من 0',
        );
        expect(screen.getByTestId('activity-previous')).toBeDisabled();
        expect(screen.getByTestId('activity-next')).toBeDisabled();
    });

    it('pages forward keeping the filters', () => {
        render(
            <ActivityHistory
                activities={page([row()], {
                    total: 120,
                    to: 50,
                    hasNext: true,
                })}
                filters={{ ...filters, group: 'accounts', sort: 'oldest' }}
                users={[]}
                entry={null}
            />,
        );

        fireEvent.click(screen.getByTestId('activity-next'));

        expect(router.get).toHaveBeenCalledWith(
            '/activity?group=accounts&sort=oldest&page=2',
            {},
            expect.objectContaining({ preserveState: true }),
        );
    });

    it('says what was left out of the search, and nothing when the filters are fine (D3-54)', () => {
        const props = {
            activities: page([row()]),
            users: [],
            entry: null,
        };
        const { rerender } = render(
            <ActivityHistory
                {...props}
                filters={{
                    ...filters,
                    from: '2026-12-18',
                    to: '2026-12-16',
                    error: 'range',
                }}
            />,
        );

        expect(screen.getByTestId('filter-error')).toHaveTextContent(
            'تاريخ (من) لازم يكون قبل (إلى) أو نفس اليوم.',
        );
        // The days stay as typed.
        expect(screen.getByTestId('filter-from')).toHaveValue('2026-12-18');
        expect(screen.getByTestId('filter-to')).toHaveValue('2026-12-16');

        showLanguage('en');
        rerender(
            <ActivityHistory
                {...props}
                filters={{ ...filters, error: 'invalid' }}
            />,
        );

        expect(screen.getByTestId('filter-error')).toHaveTextContent(
            "A filter wasn't valid and was left out.",
        );

        rerender(<ActivityHistory {...props} filters={filters} />);

        expect(screen.queryByTestId('filter-error')).toBeNull();
    });

    it('shows the one-entry chip and removes it', () => {
        render(
            <ActivityHistory
                activities={page([row()])}
                filters={{ ...filters, entry: 7 }}
                users={[]}
                entry={{ id: 7, name: 'يوسف أحمد', photoNumbers: ['IMG_0482'] }}
            />,
        );

        const chip = screen.getByTestId('entry-filter');
        expect(chip).toHaveTextContent('سجل عميل واحد:');
        expect(chip).toHaveTextContent('يوسف أحمد');
        expect(chip).toHaveTextContent('IMG_0482');

        fireEvent.click(screen.getByTestId('remove-entry-filter'));
        expect(router.get).toHaveBeenCalledWith(
            '/activity',
            {},
            expect.anything(),
        );
    });

    it('keeps the photo number field as typed, and focused, when its search comes back', () => {
        vi.useFakeTimers();

        try {
            const props = {
                activities: page([row()]),
                users: [],
                entry: null,
            };
            const { rerender } = render(
                <ActivityHistory {...props} filters={filters} />,
            );
            const field = screen.getByTestId('filter-photo-number');

            field.focus();
            fireEvent.change(field, { target: { value: 'IMG' } });
            vi.advanceTimersByTime(300);

            expect(router.get).toHaveBeenCalledWith(
                '/activity?photo_number=IMG',
                {},
                expect.anything(),
            );

            // More typed while the search was on its way.
            fireEvent.change(field, { target: { value: 'IMG_1' } });
            rerender(
                <ActivityHistory
                    {...props}
                    filters={{ ...filters, photoNumber: 'IMG' }}
                />,
            );

            expect(screen.getByTestId('filter-photo-number')).toBe(field);
            expect(field).toHaveFocus();
            expect(field).toHaveValue('IMG_1');

            // Back to an earlier page: the field follows it.
            rerender(
                <ActivityHistory
                    {...props}
                    filters={{ ...filters, photoNumber: '0482' }}
                />,
            );

            expect(field).toHaveValue('0482');
        } finally {
            vi.useRealTimers();
        }
    });

    it('reloads its rows on new history rows, once a burst has settled', () => {
        renderHistory([row()]);

        expect(useLiveReload).toHaveBeenCalledWith(
            'history',
            ['.activity.recorded'],
            ['activities', 'users'],
            1000,
        );
    });
});
