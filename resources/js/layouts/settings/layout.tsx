import type { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * The settings pages' frame: the page title and its line, then the page's
 * sections (Settings design; PRD 00 D22). The starter kit's appearance page
 * was replaced by the light/dark toggle in the user menu (DS-21, T-005).
 */
export default function SettingsLayout({ children }: PropsWithChildren) {
    const { t } = useTranslation();

    return (
        <div className="mx-auto flex w-full max-w-[860px] flex-col gap-6 p-4 md:p-6">
            <header className="flex flex-col gap-1">
                <h1 className="text-xl font-bold md:text-2xl">
                    {t('settings.title')}
                </h1>
                <p className="text-sm text-muted-foreground">
                    {t('settings.description')}
                </p>
            </header>

            {children}
        </div>
    );
}
