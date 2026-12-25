import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * "My account settings" (T-024; PRD 03 D3-30, D3-60). The local / CI test
 * account `test` (studio owner, password `password`) creates a new studio
 * owner with a PIN; that owner switches to a password from their own
 * settings, logs out and logs in with it. Accounts are never deleted, so each
 * run uses its own username.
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

/** A login can take over 5 s when the whole suite runs at once. */
async function expectOwnerLandingPage(page: Page): Promise<void> {
    await expect(page).toHaveURL(/\/reports\/printing$/, { timeout: 15_000 });
}

const username = `e2e-owner-${Date.now()}`;

test('an owner switches from PIN to password, logs out and logs in with it', async ({
    page,
}) => {
    // Four logins and two logouts: over 30 s when the whole suite runs at once.
    test.setTimeout(90_000);

    // A new studio owner account with a PIN (T-008).
    await logIn(page, 'test', 'password');
    await expectOwnerLandingPage(page);
    await page.goto('/accounts');
    await page.locator('[data-test="create-account"]').click();
    await page.locator('#account-name').fill('صاحب تجربة');
    await page.locator('#account-username').fill(username);
    await page.locator('[data-test="account-role"]').click();
    await page
        .getByRole('option', { name: /صاحب الاستوديو|Studio owner/ })
        .click();
    await page.locator('#account-secret').fill('1357');
    await page
        .locator('[data-test="create-account-form"] button[type="submit"]')
        .click();
    await expect(
        page.locator(`[data-test="account-${username}"]`),
    ).toBeVisible();
    await page.locator('[data-test="sidebar-menu-button"]').click();
    await page.locator('[data-test="logout-button"]').click();
    await expect(page).toHaveURL(/\/login$/);

    // The new owner opens "My account settings" from the user menu.
    await logIn(page, username, '1357');
    await expectOwnerLandingPage(page);
    await page.locator('[data-test="sidebar-menu-button"]').click();
    await page.locator('[data-test="my-account-link"]').click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.locator('[data-test="method-pin"]')).toHaveAttribute(
        'data-state',
        'on',
    );

    // A mismatch is refused under the confirmation field.
    await page.locator('[data-test="method-password"]').click();
    await page.locator('#account-secret').fill('new-owner-pass');
    await page.locator('#account-secret-confirmation').fill('other-pass');
    await page.locator('[data-test="save-login"]').click();
    await expect(
        page.getByText(
            /التأكيد مش زي اللي كتبته\.|The confirmation doesn't match\./,
        ),
    ).toBeVisible();

    await page.locator('#account-secret-confirmation').fill('new-owner-pass');
    await page.locator('[data-test="save-login"]').click();
    await expect(
        page.getByText(
            /تم الحفظ — استخدمها في الدخول الجاي|Saved — use it at your next login/,
        ),
    ).toBeVisible();

    await page.locator('[data-test="sidebar-menu-button"]').click();
    await page.locator('[data-test="logout-button"]').click();
    await expect(page).toHaveURL(/\/login$/);

    // The old PIN no longer works; the new password does.
    await logIn(page, username, '1357');
    await expect(
        page.getByText(
            /بيانات الدخول غير صحيحة|The login details are not correct/,
        ),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page).toHaveURL(/\/login$/);
    await logIn(page, username, 'new-owner-pass');
    await expectOwnerLandingPage(page);
});
