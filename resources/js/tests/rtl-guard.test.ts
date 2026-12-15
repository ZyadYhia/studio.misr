/// <reference types="node" />

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { findPhysicalUtilities } from '../../../lint/rtl-safe-classes';

/*
 * Only logical left/right utilities (design-system.md §1, TDR-004, T-005).
 * Oxlint's rtl/no-physical-direction-classes rule reports them while coding;
 * this test also covers the shadcn/ui folder and the Blade views, which the
 * linter does not read.
 */
const root = path.resolve(import.meta.dirname, '../../..');
const generated = [
    'resources/js/actions',
    'resources/js/routes',
    'resources/js/wayfinder',
    'resources/js/types/generated.d.ts',
];

function sourceFiles(dir: string): string[] {
    return readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(
        (entry) => {
            const relative = path.join(dir, entry.name);

            if (generated.includes(relative)) {
                return [];
            }

            if (entry.isDirectory()) {
                return sourceFiles(relative);
            }

            return /\.(tsx?|blade\.php)$/.test(entry.name) ? [relative] : [];
        },
    );
}

describe('RTL-safe utilities', () => {
    // Built from parts, so this file itself holds no physical utility.
    const u = (...parts: string[]): string => parts.join('-');

    it.each([
        [u('ml', '2'), [u('ml', '2')]],
        [
            `-${u('ml', '1')} ${u('mr', 'auto')}`,
            [`-${u('ml', '1')}`, u('mr', 'auto')],
        ],
        [
            `hover:${u('pl', '4')} md:${u('pr', '[3px]')}`,
            [u('pl', '4'), u('pr', '[3px]')],
        ],
        [
            `absolute ${u('left', '0')} ${u('right', '1/2')}`,
            [u('left', '0'), u('right', '1/2')],
        ],
        [
            `${u('text', 'left')} sm:${u('text', 'right')}`,
            [u('text', 'left'), u('text', 'right')],
        ],
    ])('finds the physical utilities in "%s"', (text, found) => {
        expect(findPhysicalUtilities(text)).toEqual(found);
    });

    it.each([
        'ms-2 me-auto ps-4 pe-1 start-0 end-1/2 text-start text-end',
        'data-[side=left]:slide-in-from-left-2 border-s rounded-e-md',
        'group-data-[side=left]:border-e',
    ])('accepts the logical utilities in "%s"', (text) => {
        expect(findPhysicalUtilities(text)).toEqual([]);
    });

    it('finds none in the codebase, shadcn/ui and Blade views included', () => {
        const offenders = [
            ...sourceFiles('resources/js'),
            ...sourceFiles('resources/views'),
        ].flatMap((file) =>
            findPhysicalUtilities(
                readFileSync(path.join(root, file), 'utf8'),
            ).map((utility) => `${file}: ${utility}`),
        );

        expect(offenders).toEqual([]);
    });
});
