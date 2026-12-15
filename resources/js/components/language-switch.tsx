import { useTranslation } from 'react-i18next';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useLanguage } from '@/hooks/use-language';
import type { Language } from '@/lib/i18n';
import { languages } from '@/lib/i18n';

/**
 * Arabic / English (PRD 00 D21). Saved to the account, except inside the
 * tablet layout, where it is temporary (PRD 01 D1-24).
 */
export function LanguageSwitch({ className }: { className?: string }) {
    const { t } = useTranslation();
    const { language, switchLanguage } = useLanguage();

    return (
        <div className={className}>
            <ToggleGroup
                type="single"
                variant="outline"
                value={language}
                aria-label={t('preferences.language.label')}
                onValueChange={(value) => {
                    if (value !== '') {
                        switchLanguage(value as Language);
                    }
                }}
            >
                {languages.map((value) => (
                    <ToggleGroupItem
                        key={value}
                        value={value}
                        lang={value}
                        className="gap-2 px-3"
                        data-test={`language-${value}`}
                    >
                        {t(`preferences.language.${value}`)}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
