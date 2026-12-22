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

test('a one-word name of 255 characters stays on the screen, and its role can be removed (T-033)', async ({
    page,
}) => {
    const longName = `e2e-role-${stamp}-`.padEnd(255, 'x');
    const insideTable = async () =>
        expect(
            await page
                .locator('table')
                .evaluate(
                    (el) => el.scrollWidth - el.parentElement!.clientWidth,
                ),
        ).toBeLessThanOrEqual(0);

    await page.setViewportSize({ width: 1280, height: 900 });
    await logIn(page, 'test-admin', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);
    // In Arabic: navigation.spec.ts turns this account to English for a moment.
    await expect(async () => {
        await page.goto('/roles');
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl', {
            timeout: 500,
        });
    }).toPass({ timeout: 15_000 });

    // The save button is on the same line as its hint, at the end side (DS-34).
    const save = page.locator('[data-test="save-permissions"]');
    const hint = save.locator('xpath=preceding-sibling::span');
    const saveBox = await save.boundingBox();
    const hintBox = await hint.boundingBox();
    expect(saveBox).not.toBeNull();
    expect(hintBox).not.toBeNull();
    expect(saveBox!.x + saveBox!.width).toBeLessThanOrEqual(hintBox!.x);
    expect(saveBox!.y).toBeLessThan(hintBox!.y + hintBox!.height);

    await page.locator('[data-test="create-role"]').click();
    await page.locator('#role-name').fill(longName);
    await page
        .locator('[data-test="role-name-form"] button[type="submit"]')
        .click();
    await expect(page.locator('[data-test="role-name-form"]')).toBeHidden();

    // The name wraps inside the list and the card.
    const item = page.locator(`[data-test="role-${longName}"]`);
    await expect(item).toBeVisible();

    for (const box of [
        item,
        page.locator('[data-test="role-list"]'),
        page.locator('[data-test="role-permissions"]'),
    ]) {
        expect(
            await box.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(0);
    }

    // On the accounts screen the role choice and the role column wrap it too
    // (the account is the one the first test made).
    const account = page.locator(`[data-test="account-${username}"]`);
    await page.goto('/accounts');
    await account.locator('[data-test="change-role"]').click();
    const choice = page.locator('[data-test="new-role"]');
    await choice.click();
    await page.getByRole('option', { name: longName }).click();
    await expect(choice).toContainText(longName);
    const form = page.getByRole('dialog');
    await expect(form).toBeInViewport({ ratio: 1 });
    expect(
        await form.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(0);
    await form.locator('button[type="submit"]').click();
    await expect(form).toBeHidden();
    const badge = await account.getByText(longName).boundingBox();
    expect(badge).not.toBeNull();
    expect(badge!.x).toBeGreaterThanOrEqual(0);
    expect(badge!.x + badge!.width).toBeLessThanOrEqual(1280);

    // Give the account its first role back, so the long one can be removed.
    await account.locator('[data-test="change-role"]').click();
    await choice.click();
    await page.getByRole('option', { name: roleName, exact: true }).click();
    await form.locator('button[type="submit"]').click();
    await expect(form).toBeHidden();
    await expect(account).not.toContainText(longName);

    // The dialog's buttons are on the screen and work.
    await page.goto('/roles');
    await item.click();
    await page.locator('[data-test="delete-role"]').click();
    const confirm = page.locator('[data-test="confirm-delete-role"]');
    await expect(confirm).toBeInViewport({ ratio: 1 });
    await confirm.click();
    await expect(item).toBeHidden();

    // The history shows the removed role's name inside its table and in the
    // details of the row.
    await page.goto('/activity');
    const row = page.locator('tr').filter({ hasText: longName }).first();
    await expect(row).toBeVisible();
    await insideTable();
    await row.locator('[data-test="activity-details-button"]').click();
    const details = page.locator('[data-test="activity-details"]');
    await expect(details).toContainText(longName);
    expect(
        await details.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(0);
    await insideTable();
});
