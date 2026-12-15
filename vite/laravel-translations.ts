/// <reference types="node" />

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { Plugin } from 'vite-plus';

const virtualId = 'virtual:translations';
const resolvedId = `\0${virtualId}`;

/**
 * Bundles Laravel's PHP language files as i18next resources (TDR-013).
 * `php artisan translations:export` reads and converts them; this plugin
 * exposes the result as `virtual:translations` and, in `npm run dev`,
 * reloads the page when a `lang/*.php` file changes. Nothing is generated
 * on disk, so the PHP files stay the only source.
 */
export function laravelTranslations(): Plugin {
    let langPath = '';

    return {
        name: 'laravel-translations',
        configResolved(config) {
            langPath = path.resolve(config.root, 'lang');
        },
        resolveId(id) {
            return id === virtualId ? resolvedId : undefined;
        },
        load(id) {
            if (id !== resolvedId) {
                return undefined;
            }

            return `export default ${exportTranslations()};`;
        },
        configureServer(server) {
            server.watcher.add(langPath);

            const reload = (file: string): void => {
                if (!file.startsWith(langPath) || !file.endsWith('.php')) {
                    return;
                }

                const module = server.moduleGraph.getModuleById(resolvedId);

                if (module !== undefined) {
                    server.moduleGraph.invalidateModule(module);
                }

                server.ws.send({ type: 'full-reload' });
            };

            server.watcher.on('add', reload);
            server.watcher.on('change', reload);
            server.watcher.on('unlink', reload);
        },
    };
}

function exportTranslations(): string {
    try {
        return execFileSync('php', ['artisan', 'translations:export'], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
        });
    } catch (error) {
        const output =
            error instanceof Error && 'stdout' in error
                ? String(error.stdout)
                : String(error);

        throw new Error(
            `laravel-translations: the PHP language files can't be exported.\n${output.trim()}`,
        );
    }
}
