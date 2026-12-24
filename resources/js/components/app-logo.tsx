import { usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import StudioLogo from '@/components/studio-logo';

/**
 * The sidebar header (design-system.md DS-2, DS-29): the logo (36 × 46 px),
 * then «Misr Studio» and its subtitle. Collapsed to icons, the logo alone
 * shows.
 */
export default function AppLogo({ subtitle = true }: { subtitle?: boolean }) {
    const { t } = useTranslation();
    const { name } = usePage().props;

    return (
        <>
            <StudioLogo size="sidebar" />
            <div className="grid flex-1 text-start leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-semibold">{name}</span>
                {subtitle && (
                    <span className="truncate text-xs text-muted-foreground">
                        {t('navigation.app_subtitle')}
                    </span>
                )}
            </div>
        </>
    );
}
