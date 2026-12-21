/// <reference types="node" />

import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run in a real browser against the local Herd HTTPS site
 * (TDR-014). Set E2E_BASE_URL to point them at another setup, e.g. Sail.
 */
export default defineConfig({
    testDir: './tests/e2e',
    globalTeardown: './tests/e2e/global-teardown.ts',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    // In CI the HTML report is kept too, so a failed run can upload it
    // (TDR-019).
    reporter: process.env.CI
        ? [['github'], ['html', { open: 'never' }]]
        : 'list',
    use: {
        baseURL: process.env.E2E_BASE_URL ?? 'https://studio-misr.test',
        // Copy buttons need clipboard access in a secure (HTTPS) context.
        permissions: ['clipboard-read', 'clipboard-write'],
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
