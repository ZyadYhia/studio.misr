import { Head, router } from '@inertiajs/react';
import { Printer, RotateCcw } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PrintedPhotosDialog } from '@/components/entries/printed-photos-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLiveReload } from '@/hooks/use-live-reload';
import { useNewDayReload } from '@/hooks/use-new-day-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { ready } from '@/routes/entries';
import { updateMany } from '@/routes/entries/print-status';
import { ReadyFilters } from './filters';
import {
    afterRefusal,
    afterSave,
    allPrinted,
    canBeMarked,
    setBack,
} from './my-changes';
import { ReadyTable } from './ready-table';
import type { Filters, ReadyEntry, ReadyQuery } from './types';
import { useMyChanges } from './use-my-changes';
import { WholeListDialog } from './whole-list-dialog';

type Props = {
    /** The chosen day's entries that aren't fully printed. */
    entries: ReadyEntry[];
    filters: Filters;
};

type PrintStatusChangedData =
    App.DataTransferObjects.Output.PrintStatusChangedData;
type PrintStatusesChangedData =
    App.DataTransferObjects.Output.PrintStatusesChangedData;

const ENTRY_EVENTS = [
    '.entry.created',
    '.photo_number.added',
    '.print_status.changed',
    '.entry.updated',
];
// The day too: a reload just after midnight moves the list to the new day.
const PROPS = ['entries', 'filters'];

/**
 * «جاهز للطباعة»: the entries with all their photo numbers, day by day,
 * marked printed one by one or all at once (PRD 02 D2-15, D2-18, D2-41,
 * D2-45, D2-51 – D2-53, D2-56; design: Ready artboard, DS-38, T-012). Live.
 */
export default function Ready({ entries, filters }: Props) {
    const { t } = useTranslation();
    const title = t('ready.title');
    // The rows whose change is on its way to the server.
    const [saving, setSaving] = useState<readonly ReadyEntry[]>([]);
    const { rows, changes, change } = useMyChanges(entries, filters, saving);
    // The entry as it was when its photo dialog opened, on that day's list.
    const [choosing, setChoosing] = useState<{
        entry: ReadyEntry;
        day: string;
    } | null>(null);
    const [asking, setAsking] = useState<App.Enums.PrintStatus | null>(null);
    const [failed, setFailed] = useState(false);

    usePageTitleBreadcrumb(title);
    useLiveReload('entries', ENTRY_EVENTS, PROPS);
    useNewDayReload(PROPS);

    const left = rows.filter(canBeMarked);
    const printed = rows.filter(({ print }) => print.status === 'printed');
    const isSaving = saving.length > 0;
    const toChange = asking === 'not_printed' ? printed : left;

    // Nobody left to change, e.g. printed on another screen (D2-56 f).
    if (asking !== null && toChange.length === 0) {
        setAsking(null);
    }

    // What was last asked for, until the page shows it: a day chosen before
    // the sort is answered keeps that sort (D2-45).
    const asked = useRef<ReadyQuery | null>(null);

    const changeFilters = useCallback(
        (choice: Partial<ReadyQuery>) => {
            const current: ReadyQuery = asked.current ?? {
                day: filters.day === filters.today ? undefined : filters.day,
                sort: filters.sort,
            };
            const query: ReadyQuery = { ...current, ...choice };

            if (query.day === current.day && query.sort === current.sort) {
                return;
            }

            asked.current = query;

            router.get(
                ready.url({
                    query: {
                        day: query.day,
                        sort: query.sort === 'oldest' ? undefined : query.sort,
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

    function changed(
        entry: ReadyEntry,
        { saved, latest }: PrintStatusChangedData,
    ): void {
        change((current) =>
            saved
                ? afterSave(current, entry, latest)
                : afterRefusal(current, latest),
        );
    }

    function markSaving(entry: ReadyEntry, now: boolean): void {
        setSaving(now ? [entry] : []);
    }

    function ask(status: App.Enums.PrintStatus): void {
        setFailed(false);
        setAsking(status);
    }

    function changeAll(): void {
        if (asking === null || isSaving) {
            return;
        }

        const status = asking;
        const sent = toChange.map((entry) => ({
            entry,
            // Only what this user marked here is set back (D2-51).
            photos: [...(changes[entry.id]?.marked ?? [])],
        }));

        const fail = (): false => {
            setFailed(true);

            // Handled here: no Inertia error page (D2-56 g).
            return false;
        };

        const done = (result: PrintStatusesChangedData): void => {
            change((current) => {
                const versions = new Map(
                    result.changed.map(({ id, version }) => [id, version]),
                );
                const saved = sent.reduce((all, { entry, photos }) => {
                    const version = versions.get(entry.id);

                    return version === undefined
                        ? all
                        : afterSave(
                              all,
                              entry,
                              status === 'printed'
                                  ? allPrinted(entry.print, version)
                                  : setBack(entry.print, version, photos),
                          );
                }, current);

                return result.latest.reduce(afterRefusal, saved);
            });
            showResult(status, result);
        };

        setFailed(false);
        setSaving(toChange);
        router.put(
            updateMany.url(),
            {
                status,
                entries: sent.map(({ entry, photos }) => ({
                    id: entry.id,
                    version: entry.print.version,
                    ...(status === 'not_printed' && { photo_numbers: photos }),
                })),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setAsking(null),
                onFlash: ({ printStatuses }) => {
                    if (printStatuses !== undefined) {
                        done(printStatuses);
                    }
                },
                onError: fail,
                onHttpException: fail,
                onNetworkError: fail,
                onFinish: () => setSaving([]),
            },
        );
    }

    /** How many customers changed, and how many were skipped (D2-51, D2-56 h). */
    function showResult(
        status: App.Enums.PrintStatus,
        { changed: { length: count }, skipped }: PrintStatusesChangedData,
    ): void {
        if (count === 0) {
            toast.warning(t('ready.saved_none', { count: skipped }));

            return;
        }

        const saved = t(`ready.${status}.saved`, {
            people: t('ready.people', { count }),
        });

        toast.success(
            skipped === 0
                ? saved
                : t('ready.saved_some', {
                      saved,
                      people: t('ready.people', { count: skipped }),
                  }),
        );
    }

    return (
        <>
            <Head title={title} />

            <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 md:gap-6 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl font-bold md:text-2xl">
                                {title}
                            </h1>
                            <Badge
                                className="bg-status-not-printed text-status-not-printed-foreground"
                                data-test="ready-count"
                            >
                                <span
                                    className="size-1.5 rounded-full bg-current"
                                    aria-hidden="true"
                                />
                                {t('ready.count', { number: left.length })}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {t('ready.subtitle')}
                        </p>
                    </div>
                    {/* 14 px on a phone, so both fit on one line (DS-38). */}
                    <div className="flex flex-wrap gap-2">
                        {printed.length > 0 && (
                            <Button
                                type="button"
                                variant="outline"
                                className="max-md:text-sm"
                                onClick={() => ask('not_printed')}
                                disabled={isSaving}
                                data-test="set-all-back"
                            >
                                <RotateCcw aria-hidden="true" />
                                {t('ready.not_printed.button')}
                            </Button>
                        )}
                        <Button
                            type="button"
                            className="max-md:text-sm"
                            onClick={() => ask('printed')}
                            disabled={left.length === 0 || isSaving}
                            data-test="mark-all"
                        >
                            <Printer aria-hidden="true" />
                            {t('ready.printed.button')}
                        </Button>
                    </div>
                </div>

                <ReadyFilters
                    filters={filters}
                    disabled={isSaving}
                    onChange={changeFilters}
                />

                {rows.length > 0 ? (
                    <>
                        <ReadyTable
                            entries={rows}
                            day={filters.day}
                            saving={isSaving}
                            onChoosePhotos={(entry) =>
                                setChoosing({ entry, day: filters.day })
                            }
                            onChanged={changed}
                            onSaving={markSaving}
                        />
                        <p className="text-[13px] text-muted-foreground">
                            {t('ready.note')}
                        </p>
                    </>
                ) : (
                    <NothingReady />
                )}
            </div>

            <WholeListDialog
                status={asking}
                count={toChange.length}
                saving={isSaving}
                failed={failed}
                onClose={() => setAsking(null)}
                onConfirm={changeAll}
            />

            {choosing !== null && (
                <PrintedPhotosDialog
                    key={choosing.entry.id}
                    entry={choosing.entry.print}
                    name={choosing.entry.name}
                    onClose={() => setChoosing(null)}
                    onChanged={(result) => {
                        if (choosing.day === filters.day) {
                            changed(choosing.entry, result);
                        }
                    }}
                    onSaving={(now) => {
                        if (choosing.day === filters.day) {
                            markSaving(choosing.entry, now);
                        }
                    }}
                />
            )}
        </>
    );
}

/** The chosen day has nothing to print (D2-52, DS-38). */
function NothingReady() {
    const { t } = useTranslation();

    return (
        <div
            className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-card px-4 py-12 text-center text-muted-foreground shadow-xs"
            data-test="ready-empty"
        >
            <Printer className="size-10" aria-hidden="true" />
            <p className="font-semibold text-foreground">
                {t('ready.empty.title')}
            </p>
            <p className="text-sm">{t('ready.empty.hint')}</p>
        </div>
    );
}
