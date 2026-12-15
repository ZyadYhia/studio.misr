import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import resources from 'virtual:translations';

export type Language = App.Enums.Locale;
export type Direction = 'ltr' | 'rtl';

/** Screens are Arabic by default (PRD 00 D21). */
export const defaultLanguage: Language = 'ar';

export const languages: readonly Language[] = ['ar', 'en'];

/** Arabic reads right to left, English left to right (TDR-004). */
export function directionOf(language: Language): Direction {
    return language === 'ar' ? 'rtl' : 'ltr';
}

function isLanguage(value: string): value is Language {
    return (languages as readonly string[]).includes(value);
}

/** The language the server rendered into <html lang> (the user's, or Arabic). */
function documentLanguage(): Language {
    if (typeof document === 'undefined') {
        return defaultLanguage;
    }

    const lang = document.documentElement.lang;

    return isLanguage(lang) ? lang : defaultLanguage;
}

/**
 * Shows the UI in a language: i18next strings and <html lang dir>. Saving it
 * to the account is the caller's choice (use-language.ts).
 */
export function showLanguage(language: Language): void {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = language;
        document.documentElement.dir = directionOf(language);
    }

    void i18next.changeLanguage(language);
}

/** The language on screen now. */
export function currentLanguage(): Language {
    const language = i18next.language;

    return isLanguage(language) ? language : defaultLanguage;
}

/** Calls back whenever the language on screen changes. */
export function onLanguageChange(callback: () => void): () => void {
    i18next.on('languageChanged', callback);

    return () => i18next.off('languageChanged', callback);
}

// Translations are bundled at build time from Laravel's lang files; no
// runtime fetch (TDR-013).
void i18next.use(initReactI18next).init({
    resources,
    lng: documentLanguage(),
    fallbackLng: defaultLanguage,
    supportedLngs: languages,
    initAsync: false,
    interpolation: {
        // React already escapes rendered strings.
        escapeValue: false,
    },
});

export default i18next;
