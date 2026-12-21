import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The accounts screen (T-008; PRD 03 D3-11, D3-50). Uses the local / CI test
 * account `test` (studio owner, password `password`) from DatabaseSeeder.
 * Accounts are never deleted, so each run creates a new staff account with
 * its own username.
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
): Promise<void> {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
}

const username = `e2e-${Date.now()}`;

test('the owner creates a staff account, which can log in with its PIN', async ({
    page,
    browser,
}) => {
    await logIn(page, 'test', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);
    await page.goto('/accounts');

    await page.locator('[data-test="create-account"]').click();
    await page.locator('#account-name').fill('موظف تجربة');
    await page.locator('#account-username').fill(username);
    await page.locator('#account-secret').fill('4321');
    await page
        .locator('[data-test="create-account-form"] button[type="submit"]')
        .click();

    const row = page.locator(`[data-test="account-${username}"]`);
    await expect(row).toBeVisible();
    await expect(
        page.locator('[data-test="create-account-form"]'),
    ).toBeHidden();

    const staff = await browser.newPage();
    await logIn(staff, username, '4321');
    await expect(staff).toHaveURL(/\/entries\/waiting$/);
    await staff.close();
});

test('a disabled account is logged out on its next request', async ({
    page,
    browser,
}) => {
    const staff = await browser.newPage();
    await logIn(staff, username, '4321');
    await expect(staff).toHaveURL(/\/entries\/waiting$/);

    await logIn(page, 'test', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);
    await page.goto('/accounts');

    const row = page.locator(`[data-test="account-${username}"]`);
    await row.locator('[data-test="disable-account"]').click();
    await page.locator('[data-test="confirm-disable"]').click();
    await expect(row.locator('[data-test="enable-account"]')).toBeVisible();

    await staff.reload();
    await expect(staff).toHaveURL(/\/login$/);
    await staff.close();
});
