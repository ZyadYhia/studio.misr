import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The customer form (T-010; PRD 01 D1-2 – D1-38; PRD 02 D2-3, D2-49,
 * D2-50; design-system.md DS-30, DS-37). Uses the local / CI test accounts
 * from DatabaseSeeder: `test-tablet` ("عميل") and `test-staff`, PIN 1234.
 * Every entry saved here starts its name with «تجربة آلية»; the global
 * teardown removes those entries, their photo numbers and their activity
 * rows after the run.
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

async function logIn(page: Page, username: string): Promise<void> {
    await page.goto('/login');
    // Let React take over the form first, or the click submits it natively.
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill('1234');
    await page.locator('[data-test="login-button"]').click();
}

const ARABIC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';

/** A name only this test run uses: Arabic letters, as D1-11 allows. */
function testName(): string {
    const letters = Array.from(
        { length: 6 },
        () => ARABIC[Math.floor(Math.random() * ARABIC.length)],
    ).join('');

    return `تجربة آلية ${letters}`;
}

const field = (page: Page, name: string) =>
    page.locator(`[data-test="field-${name}"]`);

test('the tablet saves a customer after the check, then clears and thanks', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1024, height: 1180 });
    await logIn(page, 'test-tablet');
    await expect(page).toHaveURL(/\/entries\/create$/);

    await expect(page.locator('[data-test="check-banner"]')).toBeVisible();
    await expect(page.locator('[data-test="photo-numbers"]')).toHaveCount(0);

    // Messages show as the data is typed, and block the save.
    await field(page, 'name').fill('Youssef');
    await expect(
        page.getByText('الاسم بالحروف العربي والمسافات بس', { exact: false }),
    ).toBeVisible();
    await page.locator('[data-test="save"]').click();
    await expect(page.locator('[data-test="confirm-dialog"]')).toHaveCount(0);

    const name = testName();
    await field(page, 'name').fill(name);
    await field(page, 'extra_1').fill('KG2');
    await field(page, 'mobile').fill('01012344821');

    // The check: back to edit keeps the data and saves nothing.
    await page.locator('[data-test="save"]').click();
    const dialog = page.locator('[data-test="confirm-dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-test="confirm-name"]')).toHaveText(name);
    await expect(dialog.locator('[data-test="confirm-mobile"]')).toHaveText(
        '01012344821',
    );
    await dialog.locator('[data-test="confirm-back"]').click();
    await expect(dialog).toHaveCount(0);
    await expect(field(page, 'name')).toHaveValue(name);

    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();

    await expect(page.locator('[data-test="saved-message"]')).toHaveText(
        'شكرًا لك، اتفضل للمصور',
    );
    await expect(field(page, 'name')).toHaveValue('');
    await expect(field(page, 'mobile')).toHaveValue('');
    // The tablet stays on the form (D1-23).
    await expect(page).toHaveURL(/\/entries\/create$/);
});

test('the tablet saves a set with a caption per photo, in English, and goes back to Arabic', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1024, height: 1180 });
    await logIn(page, 'test-tablet');
    await expect(page).toHaveURL(/\/entries\/create$/);

    await page.locator('[data-test="language-en"]').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('[data-test="check-banner"]')).toContainText(
        'Please make sure the data you entered is correct',
    );

    await page.locator('[data-test="photo-count-more"]').click();
    await page.locator('[data-test="caption-mode-different"]').click();
    await expect(page.locator('[data-test="caption"]')).toHaveCount(2);

    await field(page, 'name').nth(0).fill(testName());
    await field(page, 'name').nth(1).fill(testName());
    await field(page, 'mobile').nth(0).fill('01012344821');
    // Photo 2's mobile follows photo 1's (D1-28).
    await expect(field(page, 'mobile').nth(1)).toHaveValue('01012344821');

    await page.locator('[data-test="save"]').click();
    const dialog = page.locator('[data-test="confirm-dialog"]');
    await expect(dialog.locator('[data-test="confirm-block"]')).toHaveCount(2);
    await expect(dialog).toContainText('Photo 2');
    await dialog.locator('[data-test="confirm-save"]').click();

    // The message keeps the customer's language; the form is back in Arabic.
    await expect(page.locator('[data-test="saved-message"]')).toHaveText(
        'Thank you, please go to the photographer.',
    );
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('[data-test="caption"]')).toHaveCount(1);
});

test('cancel clears the tablet form and goes back to Arabic', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1024, height: 1180 });
    await logIn(page, 'test-tablet');
    await expect(page).toHaveURL(/\/entries\/create$/);

    await page.locator('[data-test="language-en"]').click();
    await page.locator('[data-test="photo-count-more"]').click();
    await field(page, 'name').fill('يوسف');
    await page.locator('[data-test="cancel"]').click();

    await expect(field(page, 'name')).toHaveValue('');
    await expect(page.locator('[data-test="photo-count-value"]')).toHaveText(
        '1',
    );
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('the staff save a customer with a photo number and see it warned as used today', async ({
    page,
}) => {
    await logIn(page, 'test-staff');
    await expect(page).not.toHaveURL(/\/login$/);
    await page.goto('/entries/create');

    await expect(page.locator('h1')).toHaveText('إدخال بيانات عميل');
    await expect(page.locator('[data-test="photo-number-slot"]')).toHaveCount(
        1,
    );

    // A number part only this run uses.
    const number = String(Date.now()).slice(-9);

    await field(page, 'name').fill(testName());
    await page.locator('[data-test="photo-number-number"]').fill('٠٤٨');
    await expect(page.getByText('اكتب الأرقام بالإنجليزي (0–9)')).toBeVisible();

    await page.locator('[data-test="photo-number-number"]').fill(number);
    await expect(page.locator('[data-test="duplicate-warning"]')).toHaveCount(
        0,
    );

    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();

    await expect(page.locator('[data-test="saved-message"]')).toHaveText(
        'شكرًا لك',
    );
    await expect(page.locator('[data-test="photo-number-number"]')).toHaveValue(
        '',
    );

    // The number now counts as used today: typing it again warns, and the
    // save still goes through (D2-50).
    await field(page, 'name').fill(testName());
    await page.locator('[data-test="photo-number-number"]').fill(number);
    await expect(page.locator('[data-test="duplicate-warning"]')).toBeVisible();

    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
    await expect(page.locator('[data-test="saved-message"]')).toHaveText(
        'شكرًا لك',
    );
});
