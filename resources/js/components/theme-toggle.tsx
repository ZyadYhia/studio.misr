import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useTheme } from '@/hooks/use-theme';
import type { ThemeChoice } from '@/lib/theme';

type Option = 'light' | 'dark' | 'device';

const options: { value: Option; icon: LucideIcon }[] = [
    { value: 'light', icon: Sun },
    { value: 'dark', icon: Moon },
    { value: 'device', icon: Monitor },
];

const toChoice = (option: Option): ThemeChoice =>
    option === 'device' ? null : option;

/**
 * Light / Dark / Device (design-system.md DS-3); Device follows the device's
 * setting (DS-7). Saved to the account on every role (DS-6, DS-9).
 */
export function ThemeToggle({ className }: { className?: string }) {
    const { t } = useTranslation();
    const { theme, updateTheme } = useTheme();

    return (
        <ToggleGroup
            type="single"
            variant="outline"
            className={className}
            value={theme ?? 'device'}
            aria-label={t('preferences.theme.label')}
            onValueChange={(value) => {
                if (value !== '') {
                    updateTheme(toChoice(value as Option));
                }
            }}
        >
            {options.map(({ value, icon: Icon }) => (
                <ToggleGroupItem
                    key={value}
                    value={value}
                    className="gap-2 px-3"
                    data-test={`theme-${value}`}
                >
                    <Icon />
                    {t(`preferences.theme.${value}`)}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}
