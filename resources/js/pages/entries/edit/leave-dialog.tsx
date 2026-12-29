import { Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

type Props = {
    open: boolean;
    onLeave: () => void;
    onStay: () => void;
};

/**
 * «فيه تغييرات متحفظتش», asked by «رجوع» when something typed is not saved
 * (PRD 02 D2-59 h; design-system.md DS-44).
 */
export function LeaveDialog({ open, onLeave, onStay }: Props) {
    const { t } = useTranslation();

    return (
        <AlertDialog
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    onStay();
                }
            }}
        >
            <AlertDialogContent
                className="gap-4 rounded-[14px] bg-card p-6 text-control data-[size=default]:sm:max-w-[520px]"
                data-test="leave-dialog"
            >
                <AlertDialogHeader className="gap-1.5 text-start sm:text-start">
                    <AlertDialogTitle className="text-lg leading-snug font-semibold">
                        {t('edit_entry.leave.title')}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {t('edit_entry.leave.description')}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-row flex-wrap justify-end gap-2 sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onLeave}
                        data-test="leave-go"
                    >
                        {t('edit_entry.leave.go')}
                    </Button>
                    <Button
                        type="button"
                        onClick={onStay}
                        data-test="leave-stay"
                    >
                        <Pencil aria-hidden="true" />
                        {t('edit_entry.leave.stay')}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
