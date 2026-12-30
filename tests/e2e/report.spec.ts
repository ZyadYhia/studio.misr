import type { Browser, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The owner's printing report (T-015; PRD 00 D16; PRD 02 D2-34, D2-58). The
 * live test needs Reverb running next to the app (`php artisan
 * reverb:start`). Every entry saved here starts its name with «تجربة آلية»;
 * the global teardown removes them.
 */

/** A logged-in page of its own browser session. */
async function open(
    browser: Browser,
    username: string,
    secret: string,
): Promise<Page> {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Herd (local development only) injects a page widget; hide it (see
    // ui-foundation.spec.ts). CI has no Herd.
    await page.addInitScript(() => {
        new MutationObserver(() => {
            document.getElementById('herd-ai-host')?.remove();
        }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
    await expect(page).not.toHaveURL(/\/login$/);

    return page;
}

/** Resolves once the page joined the private entries channel. */
function joinedEntries(page: Page): Promise<void> {
    return new Promise((resolve) => {
        page.on('websocket', (socket) => {
            socket.on('framereceived', ({ payload }) => {
                const text = String(payload);

                if (
                    text.includes('subscription_succeeded') &&
                    text.includes('private-entries')
                ) {
                    resolve();
                }
            });
        });
    });
}

const ARABIC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';

/** A name only this test run uses: Arabic letters, as D1-11 allows. */
function testName(): string {
    const letters = Array.from(
        { length: 8 },
        () => ARABIC[Math.floor(Math.random() * ARABIC.length)],
    ).join('');

    return `تجربة آلية ${letters}`;
}

/** Saves a customer with their photo number, so they are ready today. */
async function saveReady(page: Page, name: string): Promise<void> {
    await page.goto('/entries/create');
    await page.locator('[data-test="field-name"]').fill(name);
    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
    await expect(page.locator('[data-test="saved-message"]')).toBeVisible();

    await page.goto('/entries/waiting');
    await page
        .locator('[data-test="waiting-row"]', { hasText: name })
        .locator('[data-test="waiting-add"]')
        .click();
    await page
        .locator('[data-test="photo-number-number"]')
        .fill(`0${String(Date.now()).slice(-8)}`);
    await page.locator('[data-test="add-save"]').click();
    await expect(
        page.locator('[data-test="waiting-row"]', { hasText: name }),
    ).toHaveCount(0);
}

test('the open report counts a photo as soon as staff mark it printed', async ({
    browser,
}) => {
    const [staff, owner] = await Promise.all([
        open(browser, 'test-staff', '1234'),
        open(browser, 'test', 'password'),
    ]);
    const name = testName();
    await saveReady(staff, name);

    const joined = joinedEntries(owner);
    await owner.goto('/reports/printing');
    await joined;

    const total = async (): Promise<number> =>
        Number(await owner.locator('[data-test="report-total"]').textContent());
    const before = await total();
    const row = owner.locator('[data-test="report-name"]', { hasText: name });
    await expect(row).toHaveCount(0);

    await staff.goto('/entries/ready');
    await staff
        .locator('[data-test="ready-row"]', { hasText: name })
        .locator('[data-test="print-control"]')
        .click();

    await expect(row).toHaveCount(1);
    // Other tests may print at the same time.
    expect(await total()).toBeGreaterThan(before);
    await expect(
        owner.locator('[data-test="report-staff"]').first(),
    ).toBeVisible();
});

test('the period and the sort are kept together, and the names can be hidden', async ({
    browser,
}) => {
    const owner = await open(browser, 'test', 'password');
    await owner.goto('/reports/printing');

    await owner.locator('[data-test="period-range"]').click();
    await owner.locator('[data-test="report-from"]').fill('1970-02-01');
    await expect(owner).toHaveURL(/from=1970-02-01/);
    await owner.locator('[data-test="report-to"]').fill('1970-02-10');
    await expect(owner).toHaveURL(/to=1970-02-10/);

    await expect(owner.locator('[data-test="report-period-text"]')).toHaveText(
        'من 1 إلى 10 فبراير 1970',
    );
    await expect(owner.locator('[data-test="report-total"]')).toHaveText('0');
    await expect(owner.locator('[data-test="names-none"]')).toBeVisible();

    await owner.locator('[data-test="names-sort"]').click();
    await owner.getByRole('option', { name: 'الأقدم أولاً' }).click();
    await expect(owner).toHaveURL(/from=1970-02-01.*sort=oldest/);

    // Backwards: today's numbers, under the line.
    await owner.locator('[data-test="report-to"]').fill('1970-01-01');
    await expect(owner.locator('[data-test="filter-error"]')).toBeVisible();

    await owner.locator('[data-test="show-names"]').click();
    await expect(owner.locator('[data-test="names-hidden"]')).toBeVisible();
    await expect(owner.locator('[data-test="names-sort"]')).toHaveCount(0);
});
