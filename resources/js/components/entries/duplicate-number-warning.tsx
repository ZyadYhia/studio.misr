import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription } from '@/components/ui/alert';

/**
 * «الرقم … اتستخدم النهاردة قبل كده», under a photo number field while it is
 * typed; it never blocks the save (PRD 02 D2-3, D2-50).
 */
export function DuplicateNumberWarning({ number }: { number: string }) {
    const { t } = useTranslation();

    return (
        <Alert
            role="status"
            className="rounded-[10px] border-0 bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground"
            data-test="duplicate-warning"
        >
            <TriangleAlert aria-hidden="true" />
            <AlertDescription className="text-current">
                {t('entries.photo_numbers.duplicate', { number })}
            </AlertDescription>
        </Alert>
    );
}
