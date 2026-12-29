import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The activity history (T-016; PRD 03 D3-23, D3-24, D3-36; TDR-018). Uses the
 * local / CI test accounts from DatabaseSeeder: `test` (studio owner,
 * password `password`) and `test-staff` (staff, PIN 1234). The live
 * update needs Reverb running next to the app (`php artisan reverb:start`).
 * The entry saved here starts its name with «تجربة آلية»; the global teardown
 * removes it.
 */

test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        new MutationObserver(() => {
            document.getElementById('herd-ai-host')?.remove();
        }).observe(document, { childList: true, subtree: true });
    });
});

async function logIn(
    page: Page,
    username: string,
    secret: string,
    landing: RegExp,
): Promise<void> {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
    await expect(page).toHaveURL(landing);
}

const username = `e2e-history-${Date.now()}`;
const name = 'موظف سجل';

test('the owner disables an account and sees it in the history with old and new values', async ({
    page,
}) => {
    await logIn(page, 'test', 'password', /\/reports\/printing$/);

    await page.goto('/accounts');
    await page.locator('[data-test="create-account"]').click();
    await page.locator('#account-name').fill(name);
    await page.locator('#account-username').fill(username);
    await page.locator('#account-secret').fill('4321');
    await page
        .locator('[data-test="create-account-form"] button[type="submit"]')
        .click();

    const account = page.locator(`[data-test="account-${username}"]`);
    await account.locator('[data-test="disable-account"]').click();
    await page.locator('[data-test="confirm-disable"]').click();
    await expect(account.locator('[data-test="enable-account"]')).toBeVisible();

    await page.goto('/activity?group=accounts');

    const row = page
        .locator('tr[data-test^="activity-"]')
        .filter({ hasText: name })
        .filter({
            has: page.locator('[data-test="activity-action"]', {
                hasText: 'إيقاف حساب',
            }),
        })
        .first();
    await expect(row).toBeVisible();

    await row.locator('[data-test="activity-details-button"]').click();
    const change = page
        .locator('[data-test="activity-details"]')
        .locator('[data-test="change-is_active"]');
    await expect(change.locator('[data-test="change-old"]')).toHaveText('نشط');
    await expect(change.locator('[data-test="change-new"]')).toHaveText(
        'موقوف',
    );
});

test('staff edit an entry and the owner sees the old and new values in its history', async ({
    page,
    browser,
}) => {
    const letters = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
    const customer = `تجربة آلية ${Array.from(
        { length: 8 },
        () => letters[Math.floor(Math.random() * letters.length)],
    ).join('')}`;

    const staff = await browser.newPage();
    await logIn(staff, 'test-staff', '1234', /\/entries\/waiting$/);
    await staff.goto('/entries/create');
    await staff.locator('[data-test="field-name"]').fill(customer);
    await staff.locator('[data-test="save"]').click();
    await staff.locator('[data-test="confirm-save"]').click();
    await expect(staff.locator('[data-test="saved-message"]')).toBeVisible();
    await staff.goto(`/search?name=${encodeURIComponent(customer)}`);
    await staff.locator('[data-test="edit-entry"]').click();
    await staff
        .locator('input[data-test="field-name"]')
        .fill(`${customer} جديد`);
    await staff.locator('[data-test="save"]').click();
    await staff.locator('[data-test="confirm-save"]').click();
    await expect(staff.locator('[data-test="saved-message"]')).toBeVisible();
    await expect(staff.locator('[data-test="entry-history"]')).toHaveCount(0);
    const address = staff.url();
    await staff.close();

    await logIn(page, 'test', 'password', /\/reports\/printing$/);
    await page.goto(address);
    await page.locator('[data-test="entry-history"]').click();
    await expect(page).toHaveURL(/\/activity\?entry=\d+$/);

    const row = page.locator('tr[data-test^="activity-"]').filter({
        has: page.locator('[data-test="activity-action"]', {
            hasText: 'تعديل بيانات',
        }),
    });
    await expect(row).toContainText('Test Staff');
    await row.locator('[data-test="activity-details-button"]').click();
    const change = page
        .locator('[data-test="activity-details"]')
        .locator('[data-test="change-name"]');
    await expect(change.locator('[data-test="change-old"]')).toHaveText(
        customer,
    );
    await expect(change.locator('[data-test="change-new"]')).toHaveText(
        `${customer} جديد`,
    );
});

test('staff can not open the history', async ({ page }) => {
    await logIn(page, 'test-staff', '1234', /\/entries\/waiting$/);

    const response = await page.goto('/activity');

    expect(response?.status()).toBe(403);
    await expect(page.locator('[data-test="activity-paging"]')).toHaveCount(0);
});

test('an open history shows a new action live', async ({ page, browser }) => {
    test.setTimeout(90_000);
    await logIn(page, 'test', 'password', /\/reports\/printing$/);
    // Only logins, so the rows other tests add don't push it off the page.
    await page.goto('/activity?group=log_in_and_out');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-test="activity-paging"]')).toBeVisible();
    // The staff account's newest login: other tests add rows of their own at
    // the same time, so it isn't always the first row.
    const login = page
        .locator('tr[data-test^="activity-"]')
        .filter({ hasText: 'Test Staff' })
        .filter({
            has: page.locator('[data-test="activity-action"]', {
                hasText: 'تسجيل الدخول',
            }),
        })
        .first();
    const before =
        (await login.count()) > 0 ? await login.getAttribute('data-test') : '';

    const staff = await browser.newPage();
    await logIn(staff, 'test-staff', '1234', /\/entries\/waiting$/);
    await staff.close();

    // The history reloads 1 second after the last new row (TDR-018), so while
    // the other tests keep adding rows it waits for them to pause.
    await expect(login).toBeVisible();
    await expect(login).not.toHaveAttribute('data-test', before ?? '', {
        timeout: 60_000,
    });
});
