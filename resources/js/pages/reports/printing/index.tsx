import { Head, router } from '@inertiajs/react';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLiveReload } from '@/hooks/use-live-reload';
import { useNewDayReload } from '@/hooks/use-new-day-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { printing } from '@/routes/reports';
import { NamesCard } from './names-card';
import { PeriodCard } from './period-card';
import { Totals } from './totals';
import type { Filters, Report, ReportQuery } from './types';

const REPORT_EVENTS = ['.print_status.changed', '.entry.updated'];
// The filters too: their last day moves at midnight.
const PROPS = ['report', 'filters'];

/** The report's address, without what has its default. */
function address({ period, sort, page, ...dates }: ReportQuery): string {
    return printing.url({
        query: {
            ...dates,
            period: period === 'today' ? undefined : period,
            sort: sort === 'newest' ? undefined : sort,
            page: page === 1 ? undefined : page,
        },
    });
}

/**
 * «تقرير الطباعة»: how many photos were printed in a period, in total and per
 * account, and the customers' names (PRD 00 D16, PRD 02 D2-33, D2-34, D2-58;
 * design: Report artboard, DS-43, T-015). Live.
 */
export default function PrintReportPage({
    report,
    filters,
}: {
    report: Report;
    filters: Filters;
}) {
    const { t } = useTranslation();
    const title = t('print_report.title');

    usePageTitleBreadcrumb(title);
    useLiveReload('entries', REPORT_EVENTS, PROPS);
    useNewDayReload(PROPS);

    // What was last asked for, until the page shows it: a sort chosen before
    // the period is answered keeps that period.
    const asked = useRef<ReportQuery | null>(null);

    const change = useCallback(
        (choice: Partial<ReportQuery>): void => {
            const current: ReportQuery = asked.current ?? {
                period: filters.period,
                day: filters.day ?? undefined,
                from: filters.from ?? undefined,
                to: filters.to ?? undefined,
                sort: filters.sort,
                page: filters.page,
            };
            const query: ReportQuery = { ...current, ...choice };

            // The same report again keeps as many names as the screen shows;
            // after a wrong filter it is asked for, so its line goes away.
            if (filters.error === null && address(query) === address(current)) {
                return;
            }

            // Another report starts again from its first 50 names (D2-58 c).
            query.page = choice.page ?? 1;
            asked.current = query;

            router.get(
                address(query),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    onFinish: () => {
                        // A newer choice may have replaced this one.
                        if (asked.current === query) {
                            asked.current = null;
                        }
                    },
                },
            );
        },
        [filters],
    );

    return (
        <>
            <Head title={title} />

            <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 md:gap-6 md:p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold md:text-2xl">{title}</h1>
                    <p className="text-sm text-muted-foreground">
                        {t('print_report.subtitle')}
                    </p>
                </div>

                <PeriodCard
                    filters={filters}
                    report={report}
                    onChange={change}
                />
                <Totals total={report.total} staff={report.staff} />
                <NamesCard
                    names={report.names}
                    total={report.total}
                    sort={filters.sort}
                    onSort={(sort) => change({ sort })}
                    onMore={() => change({ page: filters.page + 1 })}
                />
            </div>
        </>
    );
}
