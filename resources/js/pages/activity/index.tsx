import { Head, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useLiveReload } from '@/hooks/use-live-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { index } from '@/routes/activity';
import { ActivityDetails } from './activity-details';
import { ActivityTable } from './activity-table';
import { ActivityFiltersCard } from './filters';
import type {
    ActivityEntry,
    ActivityFilters,
    ActivityPage,
    ActivityQuery,
    ActivityUser,
} from './types';

type Props = {
    activities: ActivityPage;
    filters: ActivityFilters;
    users: ActivityUser[];
    entry: ActivityEntry | null;
};

// Every new history row reloads the rows of every open history screen
// (TDR-018 `history` channel), once a burst of rows has settled for 1 s
// (e.g. many failed logins in a row).
const LIVE_EVENTS = ['.activity.recorded'];
const LIVE_RELOAD_DELAY_MS = 1000;

/** The query the page was opened with, so filters and sort are kept. */
function currentQuery(filters: ActivityFilters): ActivityQuery {
    return {
        user: filters.user ?? undefined,
        group: filters.group ?? undefined,
        from: filters.from ?? undefined,
        to: filters.to ?? undefined,
        photo_number: filters.photoNumber ?? undefined,
        entry: filters.entry ?? undefined,
        sort: filters.sort === 'newest' ? undefined : filters.sort,
    };
}

/**
 * The activity history (PRD 03 D3-23, D3-24, D3-36, D3-51 – D3-53; PRD 02
 * D2-45; design: Activity artboard, T-016). Read only, newest first by
 * default, 50 rows a page, live.
 */
export default function ActivityHistory({
    activities,
    filters,
    users,
    entry,
}: Props) {
    const { t } = useTranslation();
    const title = t('activity.title');
    const [selectedId, setSelectedId] = useState<number | null>(null);

    usePageTitleBreadcrumb(title);
    useLiveReload(
        'history',
        LIVE_EVENTS,
        ['activities', 'users'],
        LIVE_RELOAD_DELAY_MS,
    );

    const visit = useCallback((query: ActivityQuery) => {
        router.get(
            index.url({ query }),
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, []);

    // A filter change starts again from page 1 (PRD 03 D3-36).
    const changeFilters = useCallback(
        (changes: Partial<ActivityQuery>) =>
            visit({ ...currentQuery(filters), ...changes, page: undefined }),
        [filters, visit],
    );

    const goToPage = (page: number) =>
        visit({ ...currentQuery(filters), page: page > 1 ? page : undefined });

    const selected =
        activities.rows.find((row) => row.id === selectedId) ?? null;

    return (
        <>
            <Head title={title} />

            <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold md:text-2xl">{title}</h1>
                    <p className="text-sm text-muted-foreground">
                        {t('activity.subtitle')}
                    </p>
                </div>

                <ActivityFiltersCard
                    filters={filters}
                    users={users}
                    entry={entry}
                    onChange={changeFilters}
                />

                <ActivityTable
                    rows={activities.rows}
                    selectedId={selected?.id ?? null}
                    onToggle={(row) =>
                        setSelectedId(row.id === selectedId ? null : row.id)
                    }
                />

                {selected !== null && (
                    <ActivityDetails
                        row={selected}
                        onClose={() => setSelectedId(null)}
                    />
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                        className="text-sm text-muted-foreground tabular-nums"
                        data-test="activity-paging"
                    >
                        {activities.total === 0
                            ? t('activity.paging.none')
                            : t('activity.paging.showing', {
                                  from: activities.from,
                                  to: activities.to,
                                  total: activities.total,
                              })}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!activities.hasPrevious}
                            onClick={() => goToPage(activities.page - 1)}
                            data-test="activity-previous"
                        >
                            <ChevronLeft
                                className="rtl:rotate-180"
                                aria-hidden="true"
                            />
                            {t('activity.paging.previous')}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!activities.hasNext}
                            onClick={() => goToPage(activities.page + 1)}
                            data-test="activity-next"
                        >
                            {t('activity.paging.next')}
                            <ChevronRight
                                className="rtl:rotate-180"
                                aria-hidden="true"
                            />
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
