import { router } from '@inertiajs/react';
import { Printer, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { update } from '@/routes/entries/print-status';

type PrintStatusData = App.DataTransferObjects.Output.PrintStatusData;
type PrintStatusChangedData =
    App.DataTransferObjects.Output.PrintStatusChangedData;

type Props = {
    entry: PrintStatusData;
    /**
     * An entry with several photos: the page opens `PrintedPhotosDialog` with
     * this entry. The page keeps it, so the dialog stays open when live data
     * moves or removes the row.
     */
    onChoosePhotos: (entry: PrintStatusData) => void;
    /**
     * What the server did, with the entry's latest print status: also when
     * the change was refused because someone else changed the entry first
     * (PRD 02 D2-55, D2-56).
     */
    onChanged?: (result: PrintStatusChangedData) => void;
    /** A save started (true) or ended (false). */
    onSaving?: (saving: boolean) => void;
    /** While the page saves something else. */
    disabled?: boolean;
    className?: string;
};

/**
 * «تمت الطباعة» or «رجوع لـ «لم تُطبع»»: at once for an entry with one photo,
 * through the photo dialog with several (PRD 02 D2-9, D2-32, D2-42, D2-53,
 * D2-55, DS-39). Shown only to users who may mark entries printed.
 */
export function PrintControl({
    entry,
    onChoosePhotos,
    onChanged,
    onSaving,
    disabled = false,
    className,
}: Props) {
    const { t } = useTranslation();
    const [saving, setSaving] = useState(false);

    const complete = entry.photos.length >= entry.photosExpected;
    // An entry still missing a photo number can only be set back (D2-42).
    const setsBack = entry.status === 'printed' || !complete;

    if (!complete && entry.photosPrinted === 0) {
        return null;
    }

    function press(): void {
        if (entry.photosExpected > 1) {
            onChoosePhotos(entry);

            return;
        }

        const failed = (): false => {
            toast.error(t('entries.save_failed'));

            // Handled here: no Inertia error page (D2-55).
            return false;
        };

        setSaving(true);
        onSaving?.(true);
        router.put(
            update.url(entry.entryId),
            {
                version: entry.version,
                printed: setsBack ? [] : entry.photos.map(({ id }) => id),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onFlash: ({ printStatus }) => {
                    if (printStatus !== undefined) {
                        onChanged?.(printStatus);
                    }
                },
                onError: (errors) =>
                    toast.error(
                        errors.print_status ?? t('entries.save_failed'),
                    ),
                onHttpException: failed,
                onNetworkError: failed,
                onFinish: () => {
                    setSaving(false);
                    onSaving?.(false);
                },
            },
        );
    }

    return (
        <Button
            type="button"
            size="sm"
            variant={setsBack ? 'ghost' : 'outline'}
            className={className}
            onClick={press}
            disabled={saving || disabled}
            data-test="print-control"
        >
            {setsBack ? (
                <RotateCcw aria-hidden="true" />
            ) : (
                <Printer aria-hidden="true" />
            )}
            {t(setsBack ? 'print_status.set_back' : 'print_status.mark')}
        </Button>
    );
}
