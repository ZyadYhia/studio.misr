import { Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

/**
 * A page the user may not open (403), inside the app shell, with a way back
 * to their landing page; no way back when no screen is allowed
 * (PRD 03 D3-41, design-system.md DS-25, TDR-013).
 */
export default function Forbidden() {
    const { t } = useTranslation();
    const home = usePage().props.navigation?.home ?? null;

    return (
        <>
            <Head title={t('navigation.forbidden.title')} />
            <div className="space-y-4 p-4" data-test="forbidden">
                <Heading
                    title={t('navigation.forbidden.title')}
                    description={t('navigation.forbidden.message')}
                />
                {home !== null && (
                    <Button asChild>
                        <Link href={home} data-test="forbidden-home">
                            {t('navigation.forbidden.back')}
                        </Link>
                    </Button>
                )}
            </div>
        </>
    );
}
