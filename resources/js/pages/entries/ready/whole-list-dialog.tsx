import { Printer, RotateCcw, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

type Props = {
    /** The status the whole list would get, or null while closed. */
    status: App.Enums.PrintStatus | null;
    /** How many customers change now; follows the list (D2-56 f). */
    count: number;
    saving: boolean;
    failed: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

/**
 * Asking before the whole list is marked printed or set back (PRD 02 D2-51,
 * D2-56 f, g; design-system.md DS-38).
 */
export function WholeListDialog({
    status,
    count,
    saving,
    failed,
    onClose,
    onConfirm,
}: Props) {
    const { t } = useTranslation();
    // Kept while the dialog fades out, so its texts don't change.
    const [shown, setShown] = useState({ status, count });

    if (status !== null && (status !== shown.status || count !== shown.count)) {
        setShown({ status, count });
    }

    const text = `ready.${shown.status ?? 'printed'}`;
    const Icon = shown.status === 'not_printed' ? RotateCcw : Printer;

    return (
        <AlertDialog
            open={status !== null}
            onOpenChange={(open) => {
                if (!open && !saving) {
                    onClose();
                }
            }}
        >
            <AlertDialogContent
                className="gap-4 rounded-[14px] bg-card p-6 text-control data-[size=default]:sm:max-w-[520px]"
                data-test="whole-list-dialog"
            >
                <AlertDialogHeader className="place-items-start gap-1.5 text-start">
                    <AlertDialogTitle className="text-[1.25em] leading-snug font-semibold">
                        {t(`${text}.title`, {
                            people: t('ready.people', { count: shown.count }),
                        })}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {t(`${text}.description`)}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {failed && (
                    <Alert
                        variant="danger"
                        className="rounded-[10px]"
                        data-test="save-failed"
                    >
                        <TriangleAlert aria-hidden="true" />
                        <AlertTitle className="line-clamp-none font-bold">
                            {t('entries.save_failed')}
                        </AlertTitle>
                    </Alert>
                )}

                <AlertDialogFooter className="flex-row flex-wrap justify-end">
                    <AlertDialogCancel
                        disabled={saving}
                        data-test="whole-list-cancel"
                    >
                        {t('entries.cancel')}
                    </AlertDialogCancel>
                    <Button
                        type="button"
                        onClick={onConfirm}
                        disabled={saving}
                        data-test="whole-list-confirm"
                    >
                        <Icon aria-hidden="true" />
                        {t(`${text}.button`)}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
