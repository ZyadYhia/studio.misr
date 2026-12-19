import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';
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
 * Light / Dark / Device (design-system.md DS-3) as a segmented control
 * (DS-29); Device follows the device's setting (DS-7). Saved to the account
 * on every role (DS-6, DS-9).
 *
 * `iconOnly` is the tablet's control (DS-9): light and dark only, as icons
 * with their names for screen readers; while the account follows the device,
 * the option matching how the screen looks now shows as chosen.
 */
export function ThemeToggle({
    className,
    full = false,
    iconOnly = false,
}: {
    className?: string;
    full?: boolean;
    iconOnly?: boolean;
}) {
    const { t } = useTranslation();
    const { theme, resolvedTheme, updateTheme } = useTheme();

    const shown = iconOnly
        ? options.filter(({ value }) => value !== 'device')
        : options;
    const value: Option = iconOnly ? resolvedTheme : (theme ?? 'device');

    return (
        <SegmentedControl
            type="single"
            full={full}
            className={className}
            value={value}
            aria-label={t('preferences.theme.label')}
            onValueChange={(next) => {
                if (next !== '') {
                    updateTheme(toChoice(next as Option));
                } else if (iconOnly && theme === null) {
                    // Pressing the option shown as chosen while following
                    // the device saves it as the account's choice (DS-9).
                    updateTheme(resolvedTheme);
                }
            }}
        >
            {shown.map(({ value: option, icon: Icon }) => (
                <SegmentedItem
                    key={option}
                    value={option}
                    aria-label={
                        iconOnly ? t(`preferences.theme.${option}`) : undefined
                    }
                    data-test={`theme-${option}`}
                >
                    <Icon className={iconOnly ? 'size-5' : undefined} />
                    {!iconOnly && t(`preferences.theme.${option}`)}
                </SegmentedItem>
            ))}
        </SegmentedControl>
    );
}
