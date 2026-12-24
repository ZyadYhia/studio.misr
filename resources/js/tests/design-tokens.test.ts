/// <reference types="node" />

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/*
 * Every base and status token from design-system.md §5 exists in light
 * (:root) and dark (.dark), and is mapped with @theme inline so it is a
 * Tailwind class (bg-primary, bg-status-printed, …) (T-005).
 */
const css = readFileSync(
    path.resolve(import.meta.dirname, '../../css/app.css'),
    'utf8',
);

function block(selector: string): string {
    const start = css.indexOf(`\n${selector} {`);

    expect(start, `${selector} block`).toBeGreaterThan(-1);

    return css.slice(start, css.indexOf('\n}', start));
}

// [token, light value, dark value], from design-system.md §5.
const tokens: [string, string, string][] = [
    ['background', 'white', 'slate-950'],
    ['foreground', 'slate-900', 'slate-50'],
    ['card', 'white', 'slate-900'],
    ['popover', 'white', 'slate-900'],
    ['primary', 'brand-600', 'brand-600'],
    ['primary-foreground', 'white', 'white'],
    ['brand', 'brand-500', 'brand-500'],
    ['brand-orange', 'brand-orange', 'brand-orange'],
    ['secondary', 'slate-100', 'slate-800'],
    ['muted', 'slate-100', 'slate-800'],
    ['accent', 'slate-100', 'slate-800'],
    ['muted-foreground', 'slate-500', 'slate-400'],
    ['border', 'slate-200', 'slate-800'],
    ['input', 'slate-200', 'slate-800'],
    ['ring', 'brand-500', 'brand-400'],
    ['destructive', 'red-700', 'red-600'],
    ['status-printed', 'green-100', 'green-950'],
    ['status-printed-foreground', 'green-800', 'green-300'],
    ['status-not-printed', 'slate-100', 'slate-800'],
    ['status-not-printed-foreground', 'slate-700', 'slate-300'],
    ['status-waiting-photo-number', 'violet-100', 'violet-950'],
    ['status-waiting-photo-number-foreground', 'violet-800', 'violet-300'],
    ['status-duplicate-photo-number', 'amber-100', 'amber-950'],
    ['status-duplicate-photo-number-foreground', 'amber-800', 'amber-300'],
    ['status-locked-account', 'orange-100', 'orange-950'],
    ['status-locked-account-foreground', 'orange-800', 'orange-300'],
    ['status-failed-backup', 'red-100', 'red-950'],
    ['status-failed-backup-foreground', 'red-800', 'red-300'],
    ['success', 'green-100', 'green-950'],
    ['success-foreground', 'green-800', 'green-300'],
    ['live-connected', 'green-600', 'green-600'],
    ['live-disconnected', 'amber-500', 'amber-500'],
];

describe('design tokens', () => {
    it.each(tokens)('defines --%s in light and dark', (token, light, dark) => {
        expect(block(':root')).toContain(`--${token}: var(--color-${light});`);
        expect(block('.dark')).toContain(`--${token}: var(--color-${dark});`);
    });

    it.each(tokens.map(([token]) => token).filter((t) => t !== 'brand-orange'))(
        'maps --%s to a Tailwind colour',
        (token) => {
            expect(css).toMatch(
                new RegExp(`--color-${token}: var\\(\\s*--${token}\\s*\\);`),
            );
        },
    );

    it('keeps brand-500 as the exact logo red (DS-17)', () => {
        expect(css).toContain('--color-brand-500: oklch(61.5% 0.223 27.6);');
        expect(css).toContain('--color-brand-orange: oklch(64.6% 0.205 34.3);');
    });

    it('sizes controls for PC and tablet (DS-11)', () => {
        expect(block(':root')).toContain(
            '--control-height: calc(var(--spacing) * 10);',
        );
        expect(block('.size-tablet')).toContain(
            '--control-height: calc(var(--spacing) * 13);',
        );
        expect(block('.size-tablet')).toContain(
            '--control-text: var(--text-lg);',
        );
        expect(css).toContain('--spacing-control: var(--control-height);');
        expect(css).toContain('--text-control: var(--control-text);');
    });
});
