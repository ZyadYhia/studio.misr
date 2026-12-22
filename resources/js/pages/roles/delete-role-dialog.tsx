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

type Props = {
    /** Kept while the dialog fades out, so the title keeps the name. */
    name: string;
    open: boolean;
    removing: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

/** Asking before a role created later is removed (PRD 03 D3-40; Roles design). */
export function DeleteRoleDialog({
    name,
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
            <AlertDialogContent data-test="delete-role-dialog">
                <div className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-status-failed-backup text-status-failed-backup-foreground">
                        <TriangleAlert className="size-5" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-1.5">
                        <AlertDialogTitle className="text-base wrap-anywhere">
                            {t('roles.screen.delete_title', { name })}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t('roles.screen.delete_subtitle')}
                        </AlertDialogDescription>
                    </div>
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>
                        {t('roles.screen.cancel')}
                    </AlertDialogCancel>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={removing}
                        data-test="confirm-delete-role"
                    >
                        <Trash2 aria-hidden="true" />
                        {t('roles.screen.delete')}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
