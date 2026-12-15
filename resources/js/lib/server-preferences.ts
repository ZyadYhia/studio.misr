import { router } from '@inertiajs/react';
import type { Language } from '@/lib/i18n';
import { showLanguage } from '@/lib/i18n';
import type { ThemeChoice } from '@/lib/theme';
import { showTheme } from '@/lib/theme';

const unseen = Symbol('unseen');

/**
 * Keeps the screen in step with the user's saved language and theme, sent by
 * the server on every page (shared props `locale` and `theme`). Only a change
 * in what the server sends is applied, so the tablet's temporary language
 * (TDR-013) stays until the form resets it.
 */
export function followServerPreferences(): void {
    let locale: Language | typeof unseen = unseen;
    let theme: ThemeChoice | typeof unseen = unseen;

    router.on('navigate', (event) => {
        const props = event.detail.page.props;

        if (locale !== unseen && props.locale !== locale) {
            showLanguage(props.locale);
        }

        if (theme !== unseen && props.theme !== theme) {
            showTheme(props.theme);
        }

        locale = props.locale;
        theme = props.theme;
    });
}
