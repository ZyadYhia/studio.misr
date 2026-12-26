import type { Locator, Page } from '@playwright/test';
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

async function box(
    part: Locator,
): Promise<{ x: number; y: number; width: number; height: number }> {
    const found = await part.boundingBox();
    expect(found).not.toBeNull();

    return found!;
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

test('on a phone, the username, role and status are on one line under the name', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await logIn(page, 'test', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);
    await page.goto('/accounts');

    const row = page.locator(`[data-test="account-${username}"]`);
    const name = row.getByText('موظف تجربة', { exact: true });
    await expect(name).toBeVisible();

    for (const dir of ['rtl', 'ltr'] as const) {
        // The layout follows the page's direction (logical classes only).
        await page.evaluate((value) => {
            document.documentElement.dir = value;
        }, dir);

        const rowBox = await box(row);
        const nameBox = await box(name);
        const line = [
            await box(row.getByText(username, { exact: true })),
            await box(row.locator('[data-slot="badge"]').first()),
            await box(row.locator('[data-test="account-status"]')),
        ];
        const middles = line.map((part) => part.y + part.height / 2);

        expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(4);
        expect(Math.min(...line.map((part) => part.y))).toBeGreaterThanOrEqual(
            nameBox.y + nameBox.height,
        );

        // Next to each other from the start side, 14 px apart.
        const starts = line.map((part) =>
            dir === 'rtl'
                ? rowBox.x + rowBox.width - (part.x + part.width)
                : part.x - rowBox.x,
        );
        expect(starts[0]).toBeCloseTo(14, 0);
        expect(starts[1] - starts[0] - line[0].width).toBeCloseTo(14, 0);
        expect(starts[2] - starts[1] - line[1].width).toBeCloseTo(14, 0);

        // The actions are on their own line, at the end side.
        const action = await box(row.locator('[data-test="disable-account"]'));
        const end =
            dir === 'rtl'
                ? action.x - rowBox.x
                : rowBox.x + rowBox.width - (action.x + action.width);
        expect(end).toBeCloseTo(14, 0);
        expect(action.y).toBeGreaterThanOrEqual(
            Math.max(...line.map((part) => part.y + part.height)),
        );
    }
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
