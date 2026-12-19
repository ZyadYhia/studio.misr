import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { google } from 'laravel-vite-plugin/fonts';
import { loadEnv } from 'vite';
import { defineConfig, lazyPlugins } from 'vite-plus';
import { laravelTranslations } from './vite/laravel-translations';

// Vitest starts a Vite server. Laravel's plugin refuses to start one when
// CI is set, and component tests don't need it, so it is left out there.
const runningTests = process.env.VITEST !== undefined;

export default defineConfig(({ mode }) => {
    // The dev server leaves `VITE_APP_NAME="${APP_NAME}"` as written, so the
    // tab title read «${APP_NAME}». loadEnv fills it in (T-032).
    const appName = loadEnv(mode, process.cwd(), 'VITE_').VITE_APP_NAME;

    return {
        define:
            appName === undefined
                ? {}
                : { 'import.meta.env.VITE_APP_NAME': JSON.stringify(appName) },
        plugins: lazyPlugins(() => [
            ...(runningTests
                ? []
                : [
                      laravel({
                          input: [
                              'resources/css/app.css',
                              'resources/js/app.tsx',
                          ],
                          refresh: true,
                          // Downloaded once at build time and served by the app,
                          // so they work offline (TDR-004, DS-8).
                          fonts: [
                              google('Noto Sans Arabic', {
                                  weights: [400, 500, 600, 700],
                                  subsets: ['arabic'],
                                  optimizedFallbacks: false,
                              }),
                              google('Noto Sans', {
                                  weights: [400, 500, 600, 700],
                                  subsets: ['latin'],
                                  optimizedFallbacks: false,
                              }),
                          ],
                      }),
                  ]),
            laravelTranslations(),
            inertia(),
            react({ compiler: true }),
            tailwindcss(),
            wayfinder({
                formVariants: true,
            }),
        ]),
        server: {
            watch: {
                ignored: [
                    '**/.agents/**',
                    '**/.claude/**',
                    '**/.cursor/**',
                    '**/.junie/**',
                    '**/vendor/**',
                ],
            },
        },
        test: {
            environment: 'jsdom',
            include: ['resources/js/**/*.test.{ts,tsx}'],
            setupFiles: ['resources/js/tests/setup.ts'],
            // Laravel's plugin normally provides this alias (see tsconfig paths).
            alias: {
                '@': new URL('./resources/js', import.meta.url).pathname,
            },
        },
        lint: {
            ignorePatterns: [
                'vendor/**',
                'node_modules/**',
                'public/**',
                'bootstrap/ssr/**',
                'tailwind.config.js',
                'resources/js/actions/**',
                'resources/js/components/ui/*',
                'resources/js/routes/**',
                'resources/js/wayfinder/**',
                'resources/js/types/generated.d.ts',
            ],
            // Only logical (RTL-safe) left/right utilities (TDR-004, T-005).
            jsPlugins: ['./lint/rtl-safe-classes.ts'],
            rules: {
                'rtl/no-physical-direction-classes': 'error',
            },
            options: {
                denyWarnings: true,
                typeAware: true,
            },
        },
        fmt: {
            printWidth: 80,
            tabWidth: 4,
            singleQuote: true,
            semi: true,
            singleAttributePerLine: false,
            htmlWhitespaceSensitivity: 'css',
            ignorePatterns: [
                '.github/**',
                '.claude/**',
                'docs/**',
                'composer.json',
                'resources/js/components/ui/*',
                'resources/views/mail/*',
                'resources/js/types/generated.d.ts',
            ],
            sortTailwindcss: {
                functions: ['clsx', 'cn', 'cva'],
                stylesheet: 'resources/css/app.css',
            },
        },
    };
});
