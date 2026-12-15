/**
 * The light/dark choice (design-system.md DS-3, DS-6, DS-7): `light`, `dark`,
 * or `null` to follow the device's setting. Applied as shadcn's `.dark` class
 * on <html>; saving it to the account is done by use-theme.ts.
 */
export type ThemeChoice = App.Enums.Theme | null;
export type ResolvedTheme = App.Enums.Theme;

const listeners = new Set<() => void>();
let choice: ThemeChoice = null;

function deviceQuery(): MediaQueryList | null {
    return typeof window === 'undefined'
        ? null
        : window.matchMedia('(prefers-color-scheme: dark)');
}

export function resolveTheme(theme: ThemeChoice): ResolvedTheme {
    if (theme !== null) {
        return theme;
    }

    return deviceQuery()?.matches === true ? 'dark' : 'light';
}

function apply(): void {
    if (typeof document === 'undefined') {
        return;
    }

    const resolved = resolveTheme(choice);

    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.documentElement.style.colorScheme = resolved;
    document.documentElement.dataset.theme = choice ?? '';
}

function notify(): void {
    listeners.forEach((listener) => listener());
}

export function currentTheme(): ThemeChoice {
    return choice;
}

/** Shows a light/dark choice on screen. */
export function showTheme(theme: ThemeChoice): void {
    choice = theme;
    apply();
    notify();
}

export function onThemeChange(callback: () => void): () => void {
    listeners.add(callback);

    return () => listeners.delete(callback);
}

function fromDocument(): ThemeChoice {
    const saved =
        typeof document === 'undefined'
            ? ''
            : document.documentElement.dataset.theme;

    return saved === 'light' || saved === 'dark' ? saved : null;
}

/**
 * Starts from the choice the server rendered into <html data-theme> and
 * follows device changes while the user has no saved choice (DS-7).
 */
export function initializeTheme(): void {
    choice = fromDocument();
    apply();

    deviceQuery()?.addEventListener('change', () => {
        if (choice === null) {
            apply();
            notify();
        }
    });
}
