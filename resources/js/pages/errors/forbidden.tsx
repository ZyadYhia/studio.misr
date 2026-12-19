import { Head, Link, usePage } from '@inertiajs/react';
import { Ban } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';

/**
 * A page the user may not open (403), inside the app shell: a centred empty
 * state with a way back to their landing page; no way back when no screen is
 * allowed (PRD 03 D3-41, design-system.md DS-25, DS-29, TDR-013).
 */
export default function Forbidden() {
    const { t } = useTranslation();
    const home = usePage().props.navigation?.home ?? null;
    const title = t('navigation.forbidden.title');

    usePageTitleBreadcrumb(title);

    return (
        <>
            <Head title={title} />
            <div
                className="flex flex-col items-center gap-3 px-6 py-24 text-center"
                data-test="forbidden"
            >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-primary dark:bg-brand-950">
                    <Ban className="size-6" aria-hidden="true" />
                </span>
                <h1 className="text-xl font-semibold">{title}</h1>
                <p className="text-sm text-muted-foreground">
                    {t('navigation.forbidden.message')}
                </p>
                {home !== null && (
                    <Button asChild className="mt-2">
                        <Link href={home} data-test="forbidden-home">
                            {t('navigation.forbidden.back')}
                        </Link>
                    </Button>
                )}
            </div>
        </>
    );
}
