import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle } from '@/components/ui/alert';

/**
 * What a customer-data form says after a save: «شكرًا لك» on the customer
 * form (PRD 01 D1-20, D1-31), «تم حفظ التعديلات» on the edit screen (PRD 02
 * D2-59 d; design-system.md DS-37).
 */
export function SavedAlert({ message }: { message: string }) {
    return (
        <Alert
            variant="success"
            role="status"
            className="items-center gap-x-3 rounded-[10px] text-control has-[>svg]:grid-cols-[calc(var(--spacing)*6)_1fr] [&>svg]:size-6 [&>svg]:translate-y-0 [.size-tablet_&]:px-5 [.size-tablet_&]:py-4"
            data-test="saved-message"
        >
            <CircleCheck aria-hidden="true" />
            <AlertTitle className="line-clamp-none text-[1.15em] leading-snug font-bold">
                {/* In its own language's direction, while every
                                line starts next to the icon (DS-37). */}
                <bdi>{message}</bdi>
            </AlertTitle>
        </Alert>
    );
}

/** «البيانات متحفظتش، حاول تاني»: what was typed is still there (PRD 01 D1-38). */
export function SaveFailedAlert() {
    const { t } = useTranslation();

    return (
        <Alert
            variant="danger"
            className="items-center rounded-[10px] text-control has-[>svg]:grid-cols-[calc(var(--spacing)*5)_1fr] [&>svg]:size-5 [&>svg]:translate-y-0 [.size-tablet_&]:px-5 [.size-tablet_&]:py-4"
            data-test="save-failed"
        >
            <TriangleAlert aria-hidden="true" />
            <AlertTitle className="line-clamp-none font-bold">
                {t('entries.save_failed')}
            </AlertTitle>
        </Alert>
    );
}
