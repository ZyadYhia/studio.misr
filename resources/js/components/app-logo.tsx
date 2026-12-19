import { usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

/**
 * The app name «Misr Studio» and its subtitle in the sidebar header
 * (design-system.md DS-29); the subtitle hides with the collapsed sidebar.
 * The logo image goes before the name in T-022.
 */
export default function AppLogo({ subtitle = true }: { subtitle?: boolean }) {
    const { t } = useTranslation();
    const { name } = usePage().props;

    return (
        <div className="grid flex-1 text-start leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold">{name}</span>
            {subtitle && (
                <span className="truncate text-xs text-muted-foreground">
                    {t('navigation.app_subtitle')}
                </span>
            )}
        </div>
    );
}
