import { Head, router } from '@inertiajs/react';
import { History, Search } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PrintedPhotosDialog } from '@/components/entries/printed-photos-dialog';
import { Button } from '@/components/ui/button';
import { useLiveReload } from '@/hooks/use-live-reload';
import { useNewDayReload } from '@/hooks/use-new-day-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { runsOut, useSecondsSince } from '@/hooks/use-seconds-since';
import { index } from '@/routes/search';
import { hasDate } from './date-filter';
import { SearchFilters } from './filters';
import { ResultCard } from './result-card';
import type { Filters, SearchQuery, SearchResult } from './types';
import { useCopyField } from './use-copy-field';

type Props = {
    results: App.DataTransferObjects.Output.SearchResultsData;
    filters: Filters;
    canSeeMobile: boolean;
    canMarkPrinted: boolean;
    canViewHistory: boolean;
};

const ENTRY_EVENTS = [
    '.entry.created',
    '.photo_number.added',
    '.print_status.changed',
    '.entry.updated',
];
// The filters too: their last day moves at midnight.
const PROPS = ['results', 'filters'];

/** The search's address, without what has its default. */
function address({ older, sort, page, ...query }: SearchQuery): string {
    return index.url({
        query: {
            ...query,
            older: older ? 1 : undefined,
            sort: sort === 'newest' ? undefined : sort,
            page: page === 1 ? undefined : page,
        },
    });
}

/**
 * «البحث»: finds an entry by its photo number, name, mobile or date, and
 * copies its texts one by one (PRD 02 D2-5 – D2-8, D2-17 – D2-31, D2-57;
 * design: Search artboard, DS-42, T-013, T-055). Live.
 */
export default function SearchPage({
    results,
    filters,
    canSeeMobile,
    canMarkPrinted,
    canViewHistory,
}: Props) {
    const { t } = useTranslation();
    const title = t('search.title');
    const { copied, copyField } = useCopyField();
    // The entry as it was when its photo dialog opened: it stays open when
    // the entry leaves the results.
    const [choosing, setChoosing] = useState<SearchResult | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    usePageTitleBreadcrumb(title);
    useLiveReload('entries', ENTRY_EVENTS, PROPS);
    useNewDayReload(PROPS);

    // What was last asked for, until the page shows it: a name typed before
    // the photo number is answered keeps that number.
    const asked = useRef<SearchQuery | null>(null);
    // A print status is on its way to the server, and the search that waits
    // for its answer: the two would cancel each other.
    const saving = useRef(false);
    const held = useRef<SearchQuery | null>(null);

    const search = useCallback((query: SearchQuery): void => {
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
    }, []);

    const change = useCallback(
        (choice: Partial<SearchQuery>): void => {
            const current: SearchQuery = held.current ??
                asked.current ?? {
                    photo_number: filters.photoNumber ?? undefined,
                    name: filters.name ?? undefined,
                    mobile: filters.mobile ?? undefined,
                    status: filters.status ?? undefined,
                    period: filters.period ?? undefined,
                    from: filters.from ?? undefined,
                    to: filters.to ?? undefined,
                    older: filters.older,
                    sort: filters.sort,
                    page: filters.page,
                };
            const query: SearchQuery = { ...current, ...choice };

            // Compared before the page goes back: the same search again
            // keeps as many results as the screen shows.
            if (address(query) === address(current)) {
                return;
            }

            // Another search starts again from its first 50 (D2-57 d).
            query.page = choice.page ?? 1;

            if (saving.current) {
                held.current = query;

                return;
            }

            search(query);
        },
        [filters, search],
    );

    function markSaving(now: boolean): void {
        saving.current = now;
        setIsSaving(now);

        if (now) {
            // The save cancels a search not answered yet: asked for again
            // after it.
            held.current = asked.current;

            return;
        }

        const query = held.current;

        if (query !== null) {
            held.current = null;
            search(query);
        }
    }

    const secondsSince = useSecondsSince(results, runsOut(results.entries));
    const dated = hasDate(filters);
    const { entries, total } = results;
    // A name or a mobile searches all days, as «عرض الأقدم» does (D2-21, D2-27).
    const allDays =
        filters.older || filters.name !== null || filters.mobile !== null;
    const shown = dated ? 'period' : allDays ? 'all' : 'today';

    return (
        <>
            <Head title={title} />

            <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 md:gap-6 md:p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold md:text-2xl">{title}</h1>
                    <p className="text-sm text-muted-foreground">
                        {t('search.subtitle')}
                    </p>
                </div>

                <SearchFilters
                    filters={filters}
                    canSeeMobile={canSeeMobile}
                    disabled={isSaving}
                    onChange={change}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2
                        className="text-lg font-semibold"
                        data-test="results-title"
                    >
                        {t(`search.results.${shown}`)}
                    </h2>
                    <span
                        className="text-sm text-muted-foreground"
                        role="status"
                        data-test="results-count"
                    >
                        {t('search.results.count', { count: total })}
                    </span>
                </div>

                {entries.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        {entries.map((result) => (
                            <ResultCard
                                key={result.id}
                                result={result}
                                canSeeMobile={canSeeMobile}
                                canMarkPrinted={canMarkPrinted}
                                canViewHistory={canViewHistory}
                                secondsSince={secondsSince}
                                saving={isSaving}
                                copied={copied}
                                onCopy={copyField}
                                onChoosePhotos={() => setChoosing(result)}
                                onSaving={markSaving}
                            />
                        ))}
                    </div>
                ) : (
                    <NoResults />
                )}

                {!dated && !allDays && (
                    <Button
                        type="button"
                        variant="outline"
                        className="self-center"
                        disabled={isSaving}
                        onClick={() => change({ older: true })}
                        data-test="show-older"
                    >
                        <History aria-hidden="true" />
                        {t('search.older')}
                    </Button>
                )}
                {entries.length < total && (
                    <Button
                        type="button"
                        variant="outline"
                        className="self-center"
                        disabled={isSaving}
                        onClick={() => change({ page: filters.page + 1 })}
                        data-test="show-more"
                    >
                        {t('search.more')}
                    </Button>
                )}
            </div>

            {choosing !== null && (
                <PrintedPhotosDialog
                    key={choosing.id}
                    entry={choosing.print}
                    name={choosing.name}
                    onClose={() => setChoosing(null)}
                    onSaving={markSaving}
                />
            )}
        </>
    );
}

/** Nothing found: the message only (PRD 02 D2-29). */
function NoResults() {
    const { t } = useTranslation();

    return (
        <div
            className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-card px-4 py-12 text-center text-muted-foreground shadow-xs"
            data-test="search-empty"
        >
            <Search className="size-10" aria-hidden="true" />
            <p className="font-semibold text-foreground">
                {t('search.results.none')}
            </p>
        </div>
    );
}
