import { router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { Direction, Language } from '@/lib/i18n';
import {
    currentLanguage,
    defaultLanguage,
    directionOf,
    onLanguageChange,
    showLanguage,
} from '@/lib/i18n';
import { update as updateLocaleRoute } from '@/routes/preferences/locale';

/**
 * Whether a language switch is saved to the account (PC screens) or only
 * shown for now (the "عميل" tablet, PRD 01 D1-24, TDR-013).
 */
const TemporaryLanguageContext = createContext(false);

/** Wraps the tablet layout: language switches inside it are never saved. */
export function TemporaryLanguage({ children }: { children: ReactNode }) {
    return (
        <TemporaryLanguageContext.Provider value={true}>
            {children}
        </TemporaryLanguageContext.Provider>
    );
}

export type UseLanguageReturn = {
    readonly language: Language;
    readonly direction: Direction;
    readonly switchLanguage: (language: Language) => void;
};

/**
 * The language on screen and how to switch it: shown at once (strings and
 * RTL/LTR), then saved to `users.locale`, except on the tablet.
 */
export function useLanguage(): UseLanguageReturn {
    const language = useSyncExternalStore(
        onLanguageChange,
        currentLanguage,
        () => defaultLanguage,
    );
    const temporary = useContext(TemporaryLanguageContext);

    const switchLanguage = (next: Language): void => {
        const previous = currentLanguage();

        showLanguage(next);

        if (temporary) {
            return;
        }

        router.patch(
            updateLocaleRoute.url(),
            { locale: next },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => showLanguage(previous),
            },
        );
    };

    return {
        language,
        direction: directionOf(language),
        switchLanguage,
    } as const;
}

/**
 * Puts the tablet back in Arabic for the next customer; the customer form
 * calls it after Save and after Cancel (PRD 01 D1-24, T-010).
 */
export function useResetLanguage(): () => void {
    return () => showLanguage(defaultLanguage);
}
