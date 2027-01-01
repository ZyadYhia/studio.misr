import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { EditEntryButton } from '@/components/entries/edit-entry-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { runsOut, useSecondsSince } from '@/hooks/use-seconds-since';
import { dayText } from '@/lib/entry-day';
import { mobileText } from './mobile';
import type { WaitingEntry } from './types';

/**
 * The waiting entries (PRD 02 D2-12, D2-15, D2-54): name with its extra
 * info, when it was entered, the last 4 mobile digits (only with "See
 * customer mobile", D2-54 g) and how many photo numbers are added. At phone
 * width each row stacks, with full-width buttons, as the design shows.
 */
export function WaitingTable({
    entries,
    canSeeMobile,
    onAdd,
}: {
    entries: WaitingEntry[];
    canSeeMobile: boolean;
    onAdd: (entry: WaitingEntry) => void;
}) {
    const { t } = useTranslation();
    const { language } = useLanguage();
    const secondsSince = useSecondsSince(entries, runsOut(entries));

    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full text-sm max-md:block">
                <thead className="text-[13px] text-muted-foreground max-md:hidden">
                    <tr>
                        <Th>{t('waiting.columns.name')}</Th>
                        <Th>{t('waiting.columns.entered')}</Th>
                        {canSeeMobile && <Th>{t('waiting.columns.mobile')}</Th>}
                        <Th>{t('waiting.columns.photo_numbers')}</Th>
                        <Th>
                            <span className="sr-only">
                                {t('waiting.columns.action')}
                            </span>
                        </Th>
                    </tr>
                </thead>
                <tbody className="max-md:block">
                    {entries.map((entry) => (
                        <tr
                            key={entry.id}
                            className="border-t align-middle max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3.5 max-md:gap-y-1.5 max-md:px-3.5 max-md:py-3 max-md:first:border-t-0 md:hover:bg-muted"
                            data-test="waiting-row"
                        >
                            <td className="px-4 py-3 max-md:block max-md:flex-[1_1_100%] max-md:p-0">
                                <div className="flex flex-col gap-0.5">
                                    <span className="font-semibold wrap-anywhere">
                                        {entry.name}
                                    </span>
                                    <span className="text-xs wrap-anywhere text-muted-foreground">
                                        {entry.info ?? t('entries.no_info')}
                                    </span>
                                </div>
                            </td>
                            <td className="px-4 py-3 max-md:block max-md:p-0">
                                <div className="flex flex-col items-start whitespace-nowrap">
                                    <span className="tabular-nums" dir="ltr">
                                        {entry.time}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {dayText(t, language, entry)}
                                    </span>
                                </div>
                            </td>
                            {canSeeMobile && (
                                <td className="px-4 py-3 max-md:block max-md:p-0">
                                    <span
                                        className="whitespace-nowrap text-muted-foreground tabular-nums"
                                        dir="ltr"
                                        data-test="waiting-mobile"
                                    >
                                        {mobileText(entry)}
                                    </span>
                                </td>
                            )}
                            <td className="px-4 py-3 max-md:block max-md:p-0">
                                <Badge
                                    variant="outline"
                                    className="border-transparent bg-status-waiting-photo-number text-status-waiting-photo-number-foreground"
                                    data-test="waiting-progress"
                                >
                                    {t('waiting.progress', {
                                        added: entry.photoNumbers.length,
                                        expected: entry.photosExpected,
                                    })}
                                </Badge>
                            </td>
                            <td className="px-4 py-3 text-end whitespace-nowrap max-md:block max-md:flex-[1_1_100%] max-md:p-0">
                                <div className="flex items-center justify-end gap-1.5 max-md:flex-col">
                                    <EditEntryButton
                                        entryId={entry.id}
                                        edit={entry.edit}
                                        secondsSince={secondsSince}
                                        className="max-md:w-full"
                                    />
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="max-md:w-full"
                                        onClick={() => onAdd(entry)}
                                        data-test="waiting-add"
                                    >
                                        <Plus aria-hidden="true" />
                                        {t('waiting.add')}
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Th({ children }: { children: ReactNode }) {
    return (
        <th className="px-4 py-2.5 text-start font-medium whitespace-nowrap">
            {children}
        </th>
    );
}
