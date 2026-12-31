import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle } from '@/components/ui/alert';

/**
 * «برجاء التأكد من صحة البيانات المدخلة», always above a customer-data form:
 * an information Alert, never a warning or an error, bold text in the page's
 * language (PRD 01 D1-32, D1-36, D1-37; design-system.md DS-22): 14 px on the
 * PC, the control size on the tablet. Used on the customer form (T-010) and
 * the edit screen (T-014).
 */
export function CheckBanner() {
    const { t } = useTranslation();

    return (
        <Alert
            role="note"
            className="rounded-[10px] bg-card text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*5)_1fr] [&>svg]:size-5 [.size-tablet_&]:px-5 [.size-tablet_&]:py-4 [.size-tablet_&]:text-control"
            data-test="check-banner"
        >
            <Info aria-hidden="true" />
            <AlertTitle className="line-clamp-none font-bold">
                {t('entries.banner')}
            </AlertTitle>
        </Alert>
    );
}
