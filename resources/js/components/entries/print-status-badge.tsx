import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type PrintStatusData = App.DataTransferObjects.Output.PrintStatusData;

/** «تمت الطباعة» or «لم تُطبع», for an entry or one photo (DS-13, DS-39). */
export function PrintStatusBadge({
    status,
    detail,
}: {
    status: App.Enums.PrintStatus;
    /** More in the same badge: «لم تُطبع — طُبع 1 من 3» (DS-44). */
    detail?: string;
}) {
    const { t } = useTranslation();

    return (
        <Badge
            className={cn(
                status === 'printed'
                    ? 'bg-status-printed text-status-printed-foreground'
                    : 'bg-status-not-printed text-status-not-printed-foreground',
            )}
            data-test="print-status-badge"
        >
            <span
                className="size-1.5 rounded-full bg-current"
                aria-hidden="true"
            />
            {t(`print_status.${status}`)}
            {detail !== undefined && ` — ${detail}`}
        </Badge>
    );
}

/**
 * «طُبع 1 من 3», only while some of the entry's photos are printed; the
 * screen puts it next to the entry's badge (PRD 02 D2-53, DS-39).
 */
export function PartlyPrinted({ entry }: { entry: PrintStatusData }) {
    const { t } = useTranslation();

    if (entry.status === 'printed' || entry.photosPrinted === 0) {
        return null;
    }

    return (
        <span
            className="text-xs text-muted-foreground"
            data-test="partly-printed"
        >
            {t('print_status.partly', {
                printed: entry.photosPrinted,
                total: entry.photosExpected,
            })}
        </span>
    );
}
