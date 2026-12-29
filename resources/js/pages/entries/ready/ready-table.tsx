import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PhotoNumberChip } from '@/components/entries/photo-number-chip';
import { PrintControl } from '@/components/entries/print-control';
import {
    PartlyPrinted,
    PrintStatusBadge,
} from '@/components/entries/print-status-badge';
import { useLanguage } from '@/hooks/use-language';
import { dayText } from '@/lib/entry-day';
import { cn } from '@/lib/utils';
import type { ReadyEntry } from './types';

type PrintStatusChangedData =
    App.DataTransferObjects.Output.PrintStatusChangedData;

/**
 * The entries of the chosen day (PRD 02 D2-15, D2-52, D2-53, D2-56): photo
 * numbers, name with its extra info, when it was entered, print status and
 * the control that changes it. At phone width each row stacks, with a
 * full-width button, as the design shows.
 */
export function ReadyTable({
    entries,
    day,
    saving,
    onChoosePhotos,
    onChanged,
    onSaving,
}: {
    entries: ReadyEntry[];
    /** The chosen day: an entry entered on another one shows its day. */
    day: string;
    /** One change at a time: a second one would cancel the first's answer. */
    saving: boolean;
    onChoosePhotos: (entry: ReadyEntry) => void;
    onChanged: (entry: ReadyEntry, result: PrintStatusChangedData) => void;
    onSaving: (entry: ReadyEntry, saving: boolean) => void;
}) {
    const { t } = useTranslation();
    const { language } = useLanguage();

    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full text-sm max-md:block">
                <thead className="text-[13px] text-muted-foreground max-md:hidden">
                    <tr>
                        <Th>{t('ready.columns.photo_number')}</Th>
                        <Th>{t('ready.columns.name')}</Th>
                        <Th>{t('ready.columns.entered')}</Th>
                        <Th>{t('ready.columns.status')}</Th>
                        <Th>
                            <span className="sr-only">
                                {t('ready.columns.action')}
                            </span>
                        </Th>
                    </tr>
                </thead>
                <tbody className="max-md:block">
                    {entries.map((entry) => (
                        <tr
                            key={entry.id}
                            className={cn(
                                'border-t align-middle max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3.5 max-md:gap-y-1.5 max-md:px-3.5 max-md:py-3 max-md:first:border-t-0 md:hover:bg-muted',
                                entry.print.status === 'printed' &&
                                    'opacity-65',
                            )}
                            data-test="ready-row"
                        >
                            <td className="px-4 py-3 max-md:block max-md:flex-[1_1_100%] max-md:p-0">
                                <div className="flex flex-wrap items-center gap-1">
                                    {entry.print.photos.map((photo) => (
                                        <PhotoNumberChip
                                            key={photo.id}
                                            number={photo.fullNumber}
                                        />
                                    ))}
                                </div>
                            </td>
                            <td className="px-4 py-3 max-md:block max-md:p-0">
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
                                <div className="flex flex-col items-start gap-0.5 whitespace-nowrap">
                                    <span className="tabular-nums" dir="ltr">
                                        {entry.time}
                                    </span>
                                    {entry.date !== day && (
                                        <span
                                            className="text-xs text-muted-foreground"
                                            data-test="ready-other-day"
                                        >
                                            {dayText(t, language, entry)}
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-4 py-3 max-md:block max-md:p-0">
                                <div className="flex flex-col items-start gap-1 whitespace-nowrap">
                                    <PrintStatusBadge
                                        status={entry.print.status}
                                    />
                                    <PartlyPrinted entry={entry.print} />
                                </div>
                            </td>
                            <td className="px-4 py-3 text-end whitespace-nowrap max-md:block max-md:flex-[1_1_100%] max-md:p-0">
                                <PrintControl
                                    entry={entry.print}
                                    className="max-md:w-full"
                                    disabled={saving}
                                    onChoosePhotos={() => onChoosePhotos(entry)}
                                    onChanged={(result) =>
                                        onChanged(entry, result)
                                    }
                                    onSaving={(isSaving) =>
                                        onSaving(entry, isSaving)
                                    }
                                />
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
