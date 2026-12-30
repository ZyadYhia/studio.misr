import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * Login and logout (T-006, PRD 03 D3-16 – D3-27, TDR-009, TDR-014). Uses the
 * local / CI test accounts from DatabaseSeeder: `test-staff` (PIN 1234) and
 * `test-lock` (PIN 1234), which the lockout test locks for 3 minutes.
 */
test.describe.configure({ mode: 'serial' });

// Herd (local development only) injects a page widget; hide it (see
// ui-foundation.spec.ts). CI has no Herd.
test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        new MutationObserver(() => {
            document.getElementById('herd-ai-host')?.remove();
        }).observe(document, { childList: true, subtree: true });
    });
});

async function openLogin(page: Page): Promise<void> {
    await page.goto('/login');
    // Let React take over the form first, or the click submits it natively.
    await page.waitForLoadState('networkidle');
}

async function typeUsername(page: Page, username: string): Promise<void> {
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
}

async function submit(page: Page, secret: string): Promise<void> {
    const answered = page.waitForResponse(
        (response) =>
            new URL(response.url()).pathname === '/login' &&
            response.request().method() === 'POST',
    );

    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
    await answered;
}

// A refused login clears the secret field; wait for it before the next try.
async function submitRefused(page: Page, secret: string): Promise<void> {
    await submit(page, secret);
    await expect(page.locator('#password')).toHaveValue('');
}

test('staff pick their name, log in with a PIN and log out', async ({
    page,
}) => {
    await openLogin(page);

    await page.locator('[data-test="username-select"]').click();
    await page.getByRole('option', { name: 'Test Staff' }).click();
    await submit(page, '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);

    await page.locator('[data-test="sidebar-menu-button"]').click();
    await page.locator('[data-test="logout-button"]').click();
    await expect(page).not.toHaveURL(/\/entries\/waiting$/);

    await page.goto('/entries/waiting');
    await expect(page).toHaveURL(/\/login$/);
});

test('a typed username logs in too', async ({ page }) => {
    await openLogin(page);

    await typeUsername(page, 'test-staff');
    await submit(page, '1234');

    await expect(page).toHaveURL(/\/entries\/waiting$/);
});

test('the PIN or password never runs under the show/hide button in Arabic', async ({
    page,
}) => {
    await openLogin(page);

    const field = page.locator('#password');
    const eye = field.locator('xpath=following-sibling::button');

    await field.fill('password');

    const fieldBox = await field.boundingBox();
    const eyeBox = await eye.boundingBox();
    const textStart = await field.evaluate((input) =>
        parseFloat(getComputedStyle(input).paddingLeft),
    );

    // The field is LTR, so its text starts on the left, where the button sits
    // in Arabic: the text starts after the button.
    expect(eyeBox?.x).toBe(fieldBox?.x);
    expect(textStart).toBeGreaterThanOrEqual(eyeBox?.width ?? 0);
});

test('a wrong PIN is refused', async ({ page }) => {
    await openLogin(page);

    await typeUsername(page, 'test-staff');
    await submitRefused(page, '0000');

    // An Alert in the destructive style, above the form (DS-28).
    const alert = page.locator('[data-test="login-failed"]');

    await expect(alert).toHaveText('بيانات الدخول غير صحيحة');
    // Alert text has normal letter spacing (DS-46).
    await expect(alert.locator('[data-slot="alert-title"]')).toHaveCSS(
        'letter-spacing',
        'normal',
    );
    expect((await alert.boundingBox())?.y ?? 0).toBeLessThan(
        (await page.locator('#username').boundingBox())?.y ?? 0,
    );
    await expect(page).toHaveURL(/\/login$/);

    // A right PIN resets the count again.
    await submit(page, '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);
});

test('5 wrong PINs lock the account for 3 minutes', async ({ page }) => {
    // Up to 6 logins, each checked against a hash on the server.
    test.setTimeout(90_000);

    // The locked-account Alert (DS-28, DS-13), sent under its own key.
    const locked = page.locator('[data-test="login-locked"]', {
        hasText:
            /تم إيقاف الحساب مؤقتًا بسبب محاولات خاطئة\. حاول مرة أخرى بعد \d دقائق\./,
    });

    await openLogin(page);
    await typeUsername(page, 'test-lock');

    // Safe to re-run: an earlier run may have left a lock or some tries.
    for (let attempt = 1; attempt <= 5; attempt++) {
        await submitRefused(page, '0000');

        if (await locked.isVisible()) {
            break;
        }
    }

    await expect(locked).toBeVisible();

    // The right PIN is refused while the account is locked.
    await submitRefused(page, '1234');
    await expect(locked).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
});
