import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * Settings: managing the photo number prefixes (T-009; PRD 02 D2-19,
 * D2-22 – D2-26, D2-38 – D2-40) and the first two-browser live update
 * (TDR-018, moved here from T-007). The live test needs Reverb running next to
 * the app (`php artisan reverb:start`). Uses the local / CI test account
 * `test` (studio owner, password `password`) from DatabaseSeeder. Every test
 * adds its own prefixes with a unique value and, pass or fail, removes them
 * again and puts the site's default back, so other prefixes are left as they
 * are.
 */

// Herd (local development only) injects a page widget; hide it (see
// ui-foundation.spec.ts). CI has no Herd.
test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        new MutationObserver(() => {
            document.getElementById('herd-ai-host')?.remove();
        }).observe(document, { childList: true, subtree: true });
    });
});

async function logInAsOwner(page: Page): Promise<void> {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill('test');
    await page.locator('#password').fill('password');
    await page.locator('[data-test="login-button"]').click();
    await expect(page).toHaveURL(/\/reports\/printing$/);
}

async function openSettings(page: Page): Promise<void> {
    await page.goto('/settings/photo-number-prefixes');
    await expect(page.locator('[data-test="prefixes"]')).toBeVisible();
}

function unique(label: string): string {
    return `${label}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}_`;
}

function row(page: Page, value: string) {
    return page
        .locator('[data-test="prefix-row"]')
        .filter({ has: page.getByText(value, { exact: true }) });
}

async function addPrefix(page: Page, value: string): Promise<void> {
    await page.locator('#prefix-new').fill(value);
    await page.locator('[data-test="add"] button[type="submit"]').click();
    await expect(row(page, value)).toBeVisible();
}

async function removePrefix(page: Page, value: string): Promise<void> {
    await row(page, value)
        .getByRole('button', { name: /حذف|Delete/ })
        .click();
    await page.locator('[data-test="confirm-delete"]').click();
    await expect(row(page, value)).toHaveCount(0);
}

function defaultValue(page: Page): Promise<string | null> {
    return page
        .locator('[data-test="prefix-row"]')
        .filter({ has: page.locator('[data-test="default-badge"]') })
        .locator('[data-test="prefix-value"]')
        .textContent({ timeout: 2000 })
        .catch(() => null);
}

/**
 * Puts the site back after a test, even one that failed half-way: the old
 * default marked again first (so a test prefix that is the default can be
 * removed), then every test prefix still there removed.
 */
async function cleanUp(
    page: Page,
    values: string[],
    previousDefault: string | null,
): Promise<void> {
    await openSettings(page);

    if (
        previousDefault !== null &&
        (await defaultValue(page)) !== previousDefault
    ) {
        await row(page, previousDefault)
            .getByRole('button', { name: /تعيين كافتراضية|Make default/ })
            .click();
        await expect(
            row(page, previousDefault).locator('[data-test="default-badge"]'),
        ).toBeVisible();
    }

    for (const value of values) {
        if ((await row(page, value).count()) > 0) {
            await removePrefix(page, value);
        }
    }
}

test('the owner adds, changes, marks as default and removes a prefix', async ({
    page,
}) => {
    await logInAsOwner(page);
    await openSettings(page);

    const value = unique('E2E');
    const renamed = unique('E2R');
    const previousDefault = await defaultValue(page);

    try {
        await addPrefix(page, value);

        // A duplicate is refused before it is sent.
        await page.locator('#prefix-new').fill(value);
        await expect(page.locator('[data-test="add"]')).toContainText(
            /البادئة دي موجودة بالفعل|This prefix already exists/,
        );
        await page.locator('#prefix-new').fill('');

        // Change it in its row.
        await row(page, value)
            .getByRole('button', { name: /تعديل|Edit/ })
            .click();
        await page.locator('[data-test="edit-row"] input').fill(renamed);
        await page
            .locator('[data-test="edit-row"]')
            .getByRole('button', { name: /حفظ|Save/ })
            .click();
        await expect(row(page, renamed)).toBeVisible();

        // Mark the new prefix as the default, then put the old one back.
        await row(page, renamed)
            .getByRole('button', { name: /تعيين كافتراضية|Make default/ })
            .click();
        await expect(
            row(page, renamed).locator('[data-test="default-badge"]'),
        ).toBeVisible();
        await expect(page.locator('[data-test="default-badge"]')).toHaveCount(
            1,
        );

        if (previousDefault !== null) {
            await row(page, previousDefault)
                .getByRole('button', { name: /تعيين كافتراضية|Make default/ })
                .click();
            await expect(
                row(page, previousDefault).locator(
                    '[data-test="default-badge"]',
                ),
            ).toBeVisible();
        }

        await removePrefix(page, renamed);
    } finally {
        await cleanUp(page, [value, renamed], previousDefault);
    }
});

test('a prefix added in one browser appears in another without a reload', async ({
    browser,
}) => {
    const first = await browser.newContext();
    const second = await browser.newContext();
    const here = await first.newPage();
    const there = await second.newPage();

    for (const page of [here, there]) {
        await page.addInitScript(() => {
            new MutationObserver(() => {
                document.getElementById('herd-ai-host')?.remove();
            }).observe(document, { childList: true, subtree: true });
        });
    }

    await logInAsOwner(here);
    await logInAsOwner(there);
    await openSettings(here);

    // Wait until the second browser has joined the settings channel.
    const joined = new Promise<void>((resolve) => {
        there.on('websocket', (socket) => {
            socket.on('framereceived', ({ payload }) => {
                const message = JSON.parse(String(payload)) as {
                    event?: string;
                    channel?: string;
                };

                if (
                    message.event ===
                        'pusher_internal:subscription_succeeded' &&
                    message.channel === 'private-settings'
                ) {
                    resolve();
                }
            });
        });
    });
    await openSettings(there);
    await joined;

    const value = unique('LIVE');

    try {
        await addPrefix(here, value);

        // No reload in the second browser: the live update brings it in.
        await expect(row(there, value)).toBeVisible();

        await removePrefix(here, value);
        await expect(row(there, value)).toHaveCount(0);
    } finally {
        await cleanUp(here, [value], null);
        await first.close();
        await second.close();
    }
});
