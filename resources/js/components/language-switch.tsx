import { useTranslation } from 'react-i18next';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';
import { useLanguage } from '@/hooks/use-language';
import type { Language } from '@/lib/i18n';
import { languages } from '@/lib/i18n';

/**
 * Arabic / English (PRD 00 D21), as a segmented control (DS-29). Saved to the
 * account, except inside the tablet layout, where it is temporary
 * (PRD 01 D1-24).
 */
export function LanguageSwitch({
    className,
    full = false,
}: {
    className?: string;
    full?: boolean;
}) {
    const { t } = useTranslation();
    const { language, switchLanguage } = useLanguage();

    return (
        <SegmentedControl
            type="single"
            full={full}
            className={className}
            value={language}
            aria-label={t('preferences.language.label')}
            onValueChange={(value) => {
                if (value !== '') {
                    switchLanguage(value as Language);
                }
            }}
        >
            {languages.map((value) => (
                <SegmentedItem
                    key={value}
                    value={value}
                    lang={value}
                    data-test={`language-${value}`}
                >
                    {t(`preferences.language.${value}`)}
                </SegmentedItem>
            ))}
        </SegmentedControl>
    );
}
