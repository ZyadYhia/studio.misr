import { Link } from '@inertiajs/react';
import { ClipboardPen, History, Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PrintStatusBadge } from '@/components/entries/print-status-badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { dayText } from '@/lib/entry-day';
import { index as activity } from '@/routes/activity';
import type { EditedEntry } from './types';

type Props = {
    title: string;
    entry: EditedEntry;
    canViewHistory: boolean;
};

/**
 * The entry as it is saved: its print status, when it was entered and from
 * which account, its photo numbers, and «السجل» (PRD 02 D2-59 m, PRD 03
 * D3-36).
 */
export function EntryHeader({ title, entry, canViewHistory }: Props) {
    const { t } = useTranslation();
    const { language } = useLanguage();
    const { print } = entry;
    const day = entry.isToday
        ? 'today'
        : entry.isYesterday
          ? 'yesterday'
          : 'day';
    const entered = t(`edit_entry.entered.${day}`, {
        day: dayText(t, language, entry),
        time: entry.time,
        account: entry.enteredBy,
    });

    return (
        <>
            <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-xl leading-tight font-bold md:text-2xl">
                        {title}
                    </h1>
                    <PrintStatusBadge
                        status={print.status}
                        detail={
                            print.status === 'printed' ||
                            print.photosPrinted === 0
                                ? undefined
                                : t('print_status.partly', {
                                      printed: print.photosPrinted,
                                      total: print.photosExpected,
                                  })
                        }
                    />
                </div>
                <p className="text-muted-foreground">
                    {t('edit_entry.subtitle')}
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                    <span
                        className="flex items-center gap-1"
                        data-test="entered"
                    >
                        <ClipboardPen
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        {entry.enteredOnTablet
                            ? t('edit_entry.entered.tablet', { entered })
                            : entered}
                    </span>
                    {print.photos.length > 0 && (
                        <span
                            className="flex items-center gap-1"
                            data-test="saved-numbers"
                        >
                            <Printer
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                {print.photos.map(
                                    ({ id, fullNumber }, index) => (
                                        <span key={id}>
                                            {index > 0 &&
                                                t('edit_entry.list_separator')}
                                            <bdi dir="ltr">{fullNumber}</bdi>
                                        </span>
                                    ),
                                )}
                            </span>
                        </span>
                    )}
                </div>
                {canViewHistory && (
                    <Button asChild variant="ghost" size="sm">
                        <Link
                            href={activity.url({ query: { entry: entry.id } })}
                            data-test="entry-history"
                        >
                            <History aria-hidden="true" />
                            {t('edit_entry.history')}
                        </Link>
                    </Button>
                )}
            </div>
        </>
    );
}
