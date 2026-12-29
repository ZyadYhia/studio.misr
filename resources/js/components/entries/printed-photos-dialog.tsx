import { router } from '@inertiajs/react';
import { Check, TriangleAlert } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EntryDialogContent } from '@/components/entries/entry-dialog-content';
import { PhotoNumberChip } from '@/components/entries/photo-number-chip';
import { PrintStatusBadge } from '@/components/entries/print-status-badge';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { update } from '@/routes/entries/print-status';

type PrintStatusChangedData =
    App.DataTransferObjects.Output.PrintStatusChangedData;

type Props = {
    /** The entry as it was when the dialog opened: its version is sent. */
    entry: App.DataTransferObjects.Output.PrintStatusData;
    name: string;
    onClose: () => void;
    /**
     * What the server did, with the entry's latest print status: also when
     * the change was refused because someone else changed the entry first
     * (PRD 02 D2-55, D2-56).
     */
    onChanged?: (result: PrintStatusChangedData) => void;
    /** A save started (true) or ended (false). */
    onSaving?: (saving: boolean) => void;
};

/**
 * «إيه الصور اللي اتطبعت؟»: the ticked photos become printed, the others not
 * printed (PRD 02 D2-42, D2-53, D2-55, DS-39; design: Ready and Search
 * artboards).
 */
export function PrintedPhotosDialog({
    entry,
    name,
    onClose,
    onChanged,
    onSaving,
}: Props) {
    const { t } = useTranslation();
    const complete = entry.photos.length >= entry.photosExpected;

    // Every photo is ticked; an entry still missing a photo number can only
    // have its printed ones set back (D2-42).
    const [ticked, setTicked] = useState<number[]>(() =>
        entry.photos
            .filter(({ status }) => complete || status === 'printed')
            .map(({ id }) => id),
    );
    const [error, setError] = useState<string>();
    const [saving, setSaving] = useState(false);

    const changed = entry.photos.some(
        ({ id, status }) => ticked.includes(id) !== (status === 'printed'),
    );

    function save(event: FormEvent): void {
        event.preventDefault();

        if (saving || !changed) {
            return;
        }

        const failed = (): false => {
            setError(t('entries.save_failed'));

            // Handled here: no Inertia error page (D2-55).
            return false;
        };

        setError(undefined);
        setSaving(true);
        onSaving?.(true);
        router.put(
            update.url(entry.entryId),
            { version: entry.version, printed: ticked },
            {
                preserveScroll: true,
                preserveState: true,
                onFlash: ({ printStatus }) => {
                    if (printStatus !== undefined) {
                        onChanged?.(printStatus);
                    }
                },
                // Also when someone else changed the entry: the page has its
                // latest data and the warning is a toast (D2-55).
                onSuccess: onClose,
                onError: (errors) =>
                    setError(errors.print_status ?? t('entries.save_failed')),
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
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !saving) {
                    onClose();
                }
            }}
        >
            <EntryDialogContent data-test="printed-photos-dialog">
                <form onSubmit={save} className="flex flex-col gap-4">
                    <DialogHeader className="gap-1.5 text-start">
                        <DialogTitle className="leading-snug">
                            {t('print_status.dialog.title')}
                        </DialogTitle>
                        <DialogDescription className="wrap-anywhere">
                            {t(
                                complete
                                    ? 'print_status.dialog.description'
                                    : 'print_status.dialog.description_missing',
                                { name },
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    {error !== undefined && (
                        <Alert
                            variant="danger"
                            className="rounded-[10px]"
                            data-test="save-failed"
                        >
                            <TriangleAlert aria-hidden="true" />
                            <AlertTitle className="line-clamp-none font-bold">
                                {error}
                            </AlertTitle>
                        </Alert>
                    )}

                    <div className="flex flex-col gap-2">
                        {entry.photos.map(({ id, fullNumber, status }) => {
                            const locked = !complete && status !== 'printed';

                            return (
                                <label
                                    key={id}
                                    className={cn(
                                        'flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5',
                                        locked
                                            ? 'cursor-not-allowed opacity-55'
                                            : 'cursor-pointer',
                                    )}
                                    data-test="printed-photo"
                                >
                                    <span className="flex min-w-0 items-center gap-3">
                                        <Checkbox
                                            checked={ticked.includes(id)}
                                            // The row itself is dimmed.
                                            className="disabled:opacity-100"
                                            disabled={locked || saving}
                                            onCheckedChange={(checked) =>
                                                setTicked((current) =>
                                                    checked === true
                                                        ? [...current, id]
                                                        : current.filter(
                                                              (other) =>
                                                                  other !== id,
                                                          ),
                                                )
                                            }
                                        />
                                        <PhotoNumberChip number={fullNumber} />
                                    </span>
                                    <PrintStatusBadge status={status} />
                                </label>
                            );
                        })}
                    </div>

                    <DialogFooter className="flex-row flex-wrap justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={saving}
                            data-test="printed-photos-cancel"
                        >
                            {t('entries.cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={saving || !changed}
                            data-test="printed-photos-save"
                        >
                            <Check aria-hidden="true" />
                            {t('entries.save')}
                        </Button>
                    </DialogFooter>
                </form>
            </EntryDialogContent>
        </Dialog>
    );
}
