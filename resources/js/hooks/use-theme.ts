import { router } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';
import type { ResolvedTheme, ThemeChoice } from '@/lib/theme';
import {
    currentTheme,
    onThemeChange,
    resolveTheme,
    showTheme,
} from '@/lib/theme';
import { update as updateThemeRoute } from '@/routes/preferences/theme';

export type UseThemeReturn = {
    readonly theme: ThemeChoice;
    readonly resolvedTheme: ResolvedTheme;
    readonly updateTheme: (theme: ThemeChoice) => void;
};

/**
 * The user's light/dark choice. A change shows at once and is saved to the
 * account (`users.theme`), on every account including the "عميل" tablet,
 * where it stays as the customer left it (DS-6, DS-9, DS-10).
 */
export function useTheme(): UseThemeReturn {
    const theme = useSyncExternalStore(onThemeChange, currentTheme, () => null);
    const resolvedTheme = useSyncExternalStore(
        onThemeChange,
        () => resolveTheme(currentTheme()),
        () => 'light' as const,
    );

    const updateTheme = (next: ThemeChoice): void => {
        const previous = currentTheme();

        showTheme(next);

        router.patch(
            updateThemeRoute.url(),
            { theme: next },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => showTheme(previous),
            },
        );
    };

    return { theme, resolvedTheme, updateTheme } as const;
}
