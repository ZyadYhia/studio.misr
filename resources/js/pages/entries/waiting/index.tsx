import { Head, router } from '@inertiajs/react';
import { CircleCheck, Search } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { useLiveReload } from '@/hooks/use-live-reload';
import { useNewDayReload } from '@/hooks/use-new-day-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { waiting } from '@/routes/entries';
import { AddNumbersDialog } from './add-numbers-dialog';
import { WaitingFilters } from './filters';
import type { Filters, WaitingEntry, WaitingQuery } from './types';
import { WaitingTable } from './waiting-table';

type Props = {
    entries: WaitingEntry[];
    /** Everyone waiting, whatever is searched. */
    total: number;
    filters: Filters;
    /** "See customer mobile": without it the list is by name only (D2-54 g). */
    canSeeMobile: boolean;
    prefixes: App.DataTransferObjects.Output.PhotoNumberPrefixData[];
    /** Today's full photo numbers, for the duplicate warning (PRD 02 D2-50). */
    photoNumbersToday: string[];
};

const ENTRY_EVENTS = [
    '.entry.created',
    '.photo_number.added',
    '.entry.updated',
];
const ENTRY_PROPS = ['entries', 'total', 'photoNumbersToday'];

/**
 * «في انتظار رقم الصورة»: every entry still missing a photo number, from all
 * days, and the dialog that adds them (PRD 02 D2-1 – D2-3, D2-12 – D2-16,
 * D2-45, D2-54; design: Waiting artboard, DS-40, T-011). Live.
 */
export default function Waiting({
    entries,
    total,
    filters,
    canSeeMobile,
    prefixes,
    photoNumbersToday,
}: Props) {
    const { t } = useTranslation();
    const title = t('waiting.title');
    // The entry as it was when its dialog opened: another person's change
    // never moves the fields while a number is being typed (D2-54).
    const [adding, setAdding] = useState<WaitingEntry | null>(null);

    usePageTitleBreadcrumb(title);
    useLiveReload('entries', ENTRY_EVENTS, ENTRY_PROPS);
    useLiveReload('settings', ['.prefixes.changed'], ['prefixes']);
    // «النهاردة» and today's numbers change at midnight.
    useNewDayReload(ENTRY_PROPS);

    // What was last asked for, until the page shows it: a search typed
    // before the sort is answered keeps that sort (D2-45).
    const asked = useRef<WaitingQuery | null>(null);

    const changeFilters = useCallback(
        (changes: Partial<WaitingQuery>) => {
            const query: WaitingQuery = {
                search: filters.search ?? undefined,
                sort: filters.sort,
                ...asked.current,
                ...changes,
            };

            asked.current = query;

            router.get(
                waiting.url({
                    query: {
                        search: query.search,
                        sort: query.sort === 'newest' ? undefined : query.sort,
                    },
                }),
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
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-xl font-bold md:text-2xl">
                            {title}
                        </h1>
                        <Badge
                            variant="outline"
                            className="border-transparent bg-status-waiting-photo-number text-status-waiting-photo-number-foreground"
                            data-test="waiting-total"
                        >
                            <span
                                className="size-1.5 rounded-full bg-current"
                                aria-hidden="true"
                            />
                            {t('waiting.count', { number: total })}
                        </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {t('waiting.subtitle')}
                    </p>
                </div>

                <WaitingFilters
                    filters={filters}
                    canSeeMobile={canSeeMobile}
                    onChange={changeFilters}
                />

                {entries.length > 0 ? (
                    <WaitingTable
                        entries={entries}
                        canSeeMobile={canSeeMobile}
                        onAdd={setAdding}
                    />
                ) : (
                    <NothingToShow
                        searched={filters.search !== null}
                        canSeeMobile={canSeeMobile}
                    />
                )}
            </div>

            {adding !== null && (
                <AddNumbersDialog
                    key={adding.id}
                    entry={adding}
                    canSeeMobile={canSeeMobile}
                    prefixes={prefixes}
                    photoNumbersToday={photoNumbersToday}
                    onEntryChange={setAdding}
                    onClose={() => setAdding(null)}
                />
            )}
        </>
    );
}

/** Nothing found by the search, or nobody waiting at all (D2-54). */
function NothingToShow({
    searched,
    canSeeMobile,
}: {
    searched: boolean;
    canSeeMobile: boolean;
}) {
    const { t } = useTranslation();
    const Icon = searched ? Search : CircleCheck;
    const text = searched ? 'waiting.no_results' : 'waiting.empty';
    const hint = searched && !canSeeMobile ? 'hint_name' : 'hint';

    return (
        <div
            className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-card px-4 py-12 text-center text-muted-foreground shadow-xs"
            data-test="waiting-empty"
        >
            <Icon className="size-10" aria-hidden="true" />
            <p className="font-semibold text-foreground">
                {t(`${text}.title`)}
            </p>
            <p className="text-sm">{t(`${text}.${hint}`)}</p>
        </div>
    );
}
