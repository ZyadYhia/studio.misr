import type { Browser, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The "waiting for photo number" list (T-011; PRD 02 D2-1 – D2-3, D2-12 –
 * D2-16, D2-45, D2-50, D2-54). The live tests need Reverb running next to
 * the app (`php artisan reverb:start`). Every entry saved here starts its
 * name with «تجربة آلية»; the global teardown removes them.
 */

/** A logged-in page of its own browser session. */
async function open(browser: Browser, username: string): Promise<Page> {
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
    await page.locator('#password').fill('1234');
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

async function openList(page: Page): Promise<void> {
    const joined = joinedEntries(page);

    await page.goto('/entries/waiting');
    await joined;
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

/** A number part only this run uses. */
function testNumber(): string {
    return `0${String(Date.now()).slice(-7)}${Math.floor(Math.random() * 90) + 10}`;
}

async function saveCustomer(
    page: Page,
    name: string,
    photos = 1,
): Promise<void> {
    await page.goto('/entries/create');

    for (let count = 1; count < photos; count++) {
        await page.locator('[data-test="photo-count-more"]').click();
    }

    await page.locator('[data-test="field-name"]').fill(name);
    await page.locator('[data-test="field-mobile"]').fill('01012344821');
    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
    await expect(page.locator('[data-test="saved-message"]')).toBeVisible();
}

const rowOf = (page: Page, name: string): Locator =>
    page.locator('[data-test="waiting-row"]', { hasText: name });

const field = (page: Page, index = 0): Locator =>
    page.locator('[data-test="photo-number-number"]').nth(index);

const toast = (page: Page): Locator => page.locator('[data-sonner-toast]');

test('a customer saved on the tablet appears live, gets a number and leaves every list', async ({
    browser,
}) => {
    const [tablet, staff, other] = await Promise.all([
        open(browser, 'test-tablet'),
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    await Promise.all([openList(staff), openList(other)]);

    const name = testName();
    await saveCustomer(tablet, name);

    const row = rowOf(staff, name);
    await expect(row).toBeVisible();
    await expect(row).toContainText('•••• 4821');
    await expect(row).toContainText('0 من 1');
    await expect(rowOf(other, name)).toBeVisible();

    await row.locator('[data-test="waiting-add"]').click();
    await expect(staff.locator('[data-test="add-save"]')).toBeDisabled();
    await field(staff).fill(testNumber());
    await staff.locator('[data-test="add-save"]').click();

    await expect(toast(staff)).toContainText(
        'تم الحفظ — انتقل إلى «جاهز للطباعة»',
    );
    await expect(row).toHaveCount(0);
    await expect(rowOf(other, name)).toHaveCount(0);
});

test('an entry with several photos stays until its last number, warning about one used today', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    const number = testNumber();

    await saveCustomer(staff, name, 2);
    await staff.goto('/entries/waiting');

    const row = rowOf(staff, name);
    await row.locator('[data-test="waiting-add"]').click();
    await expect(staff.locator('[data-test="photo-number-slot"]')).toHaveCount(
        2,
    );
    await field(staff).fill(number);
    await staff.locator('[data-test="add-save"]').click();
    await expect(toast(staff)).toContainText('تم الحفظ — متبقي 1 رقم');
    await expect(row).toContainText('1 من 2');

    // The number counts as used today: it warns and still saves (D2-3).
    await row.locator('[data-test="waiting-add"]').click();
    await expect(staff.locator('[data-test="added-numbers"]')).toContainText(
        number,
    );
    await field(staff).fill(number);
    await expect(
        staff.locator('[data-test="duplicate-warning"]'),
    ).toBeVisible();
    await staff.locator('[data-test="add-save"]').click();
    await expect(row).toHaveCount(0);
});

test('two people adding at once: the second sees the latest numbers', async ({
    browser,
}) => {
    const [first, second] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const name = testName();
    const number = testNumber();

    await saveCustomer(first, name);
    await Promise.all([
        first.goto('/entries/waiting'),
        second.goto('/entries/waiting'),
    ]);

    await rowOf(second, name).locator('[data-test="waiting-add"]').click();
    await field(second).fill(testNumber());

    await rowOf(first, name).locator('[data-test="waiting-add"]').click();
    await field(first).fill(number);
    await first.locator('[data-test="add-save"]').click();
    await expect(rowOf(first, name)).toHaveCount(0);

    await second.locator('[data-test="add-save"]').click();
    await expect(second.locator('[data-test="numbers-changed"]')).toHaveText(
        'حد تاني ضاف أرقام للعميل ده. راجع الأرقام وحاول تاني.',
    );
    await expect(second.locator('[data-test="added-numbers"]')).toContainText(
        number,
    );
    await expect(second.locator('[data-test="add-save"]')).toBeDisabled();
});

test('a search typed before the sort is answered keeps the sort', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    await staff.goto('/entries/waiting');

    // A slow answer to the sort alone.
    await staff.route(/waiting\?sort=oldest$/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await route.continue().catch(() => {});
    });
    await staff.locator('[data-test="waiting-sort"]').click();
    await staff.getByRole('option', { name: 'الأقدم أولاً' }).click();
    await staff.locator('[data-test="waiting-search"]').fill('4821');

    await expect(staff).toHaveURL(/search=4821&sort=oldest$/);
    await expect(staff.locator('[data-test="waiting-sort"]')).toContainText(
        'الأقدم أولاً',
    );
});

test('the add dialog opens 72 px from the top, as designed', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();

    await saveCustomer(staff, name);
    await staff.goto('/entries/waiting');
    await rowOf(staff, name).locator('[data-test="waiting-add"]').click();

    const dialog = staff.locator('[data-test="add-numbers-dialog"]');
    await expect
        .poll(async () => Math.round((await dialog.boundingBox())?.y ?? 0))
        .toBe(72);
});

test('the search and the sort work together, and opening again starts newest first', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const shared = testName();
    const [older, newer] = [`${shared} أول`, `${shared} تاني`];

    await saveCustomer(staff, older);
    await saveCustomer(staff, newer);
    await staff.goto('/entries/waiting');

    await staff.locator('[data-test="waiting-search"]').fill(shared);
    const rows = staff.locator('[data-test="waiting-row"]');
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toContainText(newer);

    await staff.locator('[data-test="waiting-sort"]').click();
    await staff.getByRole('option', { name: 'الأقدم أولاً' }).click();
    await expect(rows.nth(0)).toContainText(older);
    await expect(rows).toHaveCount(2);

    await staff.locator('[data-test="nav-entries.waiting"]').click();
    await expect(staff).toHaveURL(/\/entries\/waiting$/);
    await expect(staff.locator('[data-test="waiting-sort"]')).toContainText(
        'الأحدث أولاً',
    );
    await expect(staff.locator('[data-test="waiting-search"]')).toHaveValue('');

    await staff.locator('[data-test="waiting-search"]').fill('لا أحد بهذا');
    await expect(staff.locator('[data-test="waiting-empty"]')).toContainText(
        'مفيش نتائج',
    );
});
