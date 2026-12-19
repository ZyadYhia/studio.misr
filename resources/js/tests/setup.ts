import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vite-plus/test';

// The app's test hooks are `data-test` attributes, shared with Playwright.
configure({ testIdAttribute: 'data-test' });

afterEach(() => {
    cleanup();
});

// jsdom has no matchMedia. The device's light/dark setting (DS-7) is faked
// here; tests switch it with `setDevicePrefersDark`.
const deviceListeners = new Set<() => void>();
let devicePrefersDark = false;

export function setDevicePrefersDark(dark: boolean): void {
    devicePrefersDark = dark;
    deviceListeners.forEach((listener) => listener());
}

Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string): MediaQueryList =>
        ({
            get matches() {
                return (
                    query === '(prefers-color-scheme: dark)' &&
                    devicePrefersDark
                );
            },
            media: query,
            onchange: null,
            addEventListener: (_type: string, listener: () => void) =>
                deviceListeners.add(listener),
            removeEventListener: (_type: string, listener: () => void) =>
                deviceListeners.delete(listener),
            addListener: () => undefined,
            removeListener: () => undefined,
            dispatchEvent: () => true,
        }) as unknown as MediaQueryList,
});
