import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The roles & permissions screen (T-017; PRD 03 D3-37 – D3-40, D3-55 –
 * D3-58). Uses the local / CI test account `test-admin` (super admin,
 * password `password`) from DatabaseSeeder. The role (`e2e-role-…`) and the
 * account (`e2e-…`) are removed by the global teardown.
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

const stamp = Date.now();
const roleName = `e2e-role-${stamp}`;
const username = `e2e-${stamp}`;

test('the super admin builds a role, and its account opens only those screens', async ({
    page,
    browser,
}) => {
    await logIn(page, 'test-admin', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);
    await page.goto('/roles');

    // Create the role: it starts with no permissions (D3-58).
    await page.locator('[data-test="create-role"]').click();
    await page.locator('#role-name').fill(roleName);
    await page
        .locator('[data-test="role-name-form"] button[type="submit"]')
        .click();
    await expect(page.locator('[data-test="role-name-form"]')).toBeHidden();

    const card = page.locator('[data-test="role-permissions"]');
    await expect(card.getByRole('heading', { name: roleName })).toBeVisible();
    const search = page.locator('[id="permission-entries.search"]');
    await expect(search).not.toBeChecked();

    // Tick «البحث والنسخ» and save.
    await search.click();
    await expect(search).toBeChecked();
    const saved = page.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/permissions'),
    );
    await page.locator('[data-test="save-permissions"]').click();
    await saved;
    await page.reload();
    await page.locator(`[data-test="role-${roleName}"]`).click();
    await expect(
        page.locator('[id="permission-entries.search"]'),
    ).toBeChecked();
    await expect(
        page.locator('[id="permission-settings.manage"]'),
    ).not.toBeChecked();

    // Give the role to a new account (D3-39).
    await page.goto('/accounts');
    await page.locator('[data-test="create-account"]').click();
    await page.locator('#account-name').fill('مصور تجربة');
    await page.locator('#account-username').fill(username);
    await page.locator('[data-test="account-role"]').click();
    await page.getByRole('option', { name: roleName }).click();
    await page.locator('#account-secret').fill('4321');
    await page
        .locator('[data-test="create-account-form"] button[type="submit"]')
        .click();
    await expect(
        page.locator(`[data-test="account-${username}"]`),
    ).toBeVisible();

    // The account lands on the one screen its role opens, and no other.
    const user = await browser.newPage();
    await logIn(user, username, '4321');
    await expect(user).toHaveURL(/\/search$/);

    const settings = await user.goto('/settings/photo-number-prefixes');
    expect(settings?.status()).toBe(403);
    const accounts = await user.goto('/accounts');
    expect(accounts?.status()).toBe(403);
    await user.close();
});

test('a role an account has cannot be removed', async ({ page }) => {
    await logIn(page, 'test-admin', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);
    await page.goto('/roles');

    await page.locator(`[data-test="role-${roleName}"]`).click();
    await expect(page.locator('[data-test="delete-role"]')).toBeDisabled();
});
