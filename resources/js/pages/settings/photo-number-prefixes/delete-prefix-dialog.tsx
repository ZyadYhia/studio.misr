import { Trash2, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Prefix } from './types';

type Props = {
    /** Kept while the dialog fades out, so the title keeps its value. */
    prefix: Prefix | null;
    open: boolean;
    removing: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

/** Asking before a prefix is removed (DS-32). */
export function DeletePrefixDialog({
    prefix,
    open,
    removing,
    onClose,
    onConfirm,
}: Props) {
    const { t } = useTranslation();

    return (
        <AlertDialog
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    onClose();
                }
            }}
        >
            <AlertDialogContent data-test="delete-dialog">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-failed-backup text-status-failed-backup-foreground">
                        <TriangleAlert className="size-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-1.5">
                        <AlertDialogTitle className="text-base">
                            {t('settings.prefixes.delete_title', {
                                value: prefix?.value ?? '',
                            })}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t('settings.prefixes.delete_description')}
                        </AlertDialogDescription>
                    </div>
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>
                        {t('settings.prefixes.cancel')}
                    </AlertDialogCancel>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={removing}
                        data-test="confirm-delete"
                    >
                        <Trash2 aria-hidden="true" />
                        {t('settings.prefixes.delete')}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
