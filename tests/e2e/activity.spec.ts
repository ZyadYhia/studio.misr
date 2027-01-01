import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The activity history (T-016; PRD 03 D3-23, D3-24, D3-36; TDR-018). Uses the
 * local / CI test accounts from DatabaseSeeder: `test` (studio owner,
 * password `password`), `test-admin` (super admin, password `password`) and
 * `test-staff` (staff, PIN 1234). The live update needs Reverb running next to
 * the app (`php artisan reverb:start`).
 * The entry saved here starts its name with «تجربة آلية»; the global teardown
 * removes it, with the role (`e2e-role-…`) and the accounts (`e2e-…`).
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

const ARABIC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';

/** A name only this test run uses: Arabic letters, as D1-11 allows. */
function testName(): string {
    const letters = Array.from(
        { length: 8 },
        () => ARABIC[Math.floor(Math.random() * ARABIC.length)],
    ).join('');

    return `تجربة آلية ${letters}`;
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
    const customer = testName();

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

test('a role without "See customer mobile" sees a mobile as hidden (T-049)', async ({
    page,
    browser,
}) => {
    test.setTimeout(90_000);
    const stamp = Date.now();
    const roleName = `e2e-role-history-${stamp}`;
    const auditor = `e2e-auditor-${stamp}`;
    const customer = testName();

    // The super admin builds the role and gives it to an account.
    await logIn(page, 'test-admin', 'password', /\/reports\/printing$/);
    await page.goto('/roles');
    await page.locator('[data-test="create-role"]').click();
    await page.locator('#role-name').fill(roleName);
    await page
        .locator('[data-test="role-name-form"] button[type="submit"]')
        .click();
    await expect(
        page
            .locator('[data-test="role-permissions"]')
            .getByRole('heading', { name: roleName }),
    ).toBeVisible();
    await page.locator('[id="permission-activity_log.view"]').click();
    const saved = page.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/permissions'),
    );
    await page.locator('[data-test="save-permissions"]').click();
    await saved;
    await page.goto('/accounts');
    await page.locator('[data-test="create-account"]').click();
    await page.locator('#account-name').fill('مراجع تجربة');
    await page.locator('#account-username').fill(auditor);
    await page.locator('[data-test="account-role"]').click();
    await page.getByRole('option', { name: roleName }).click();
    await page.locator('#account-secret').fill('4321');
    await page
        .locator('[data-test="create-account-form"] button[type="submit"]')
        .click();
    await expect(
        page.locator(`[data-test="account-${auditor}"]`),
    ).toBeVisible();

    // A customer with a mobile.
    await page.goto('/entries/create');
    await page.locator('[data-test="field-name"]').fill(customer);
    await page.locator('[data-test="field-mobile"]').fill('01012344821');
    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
    await expect(page.locator('[data-test="saved-message"]')).toBeVisible();

    const openDetails = async (viewer: Page) => {
        await viewer.goto('/activity?group=entry_created');
        await viewer
            .locator('tr[data-test^="activity-"]', { hasText: customer })
            .locator('[data-test="activity-details-button"]')
            .click();

        return viewer.locator('[data-test="change-mobile"]');
    };

    await expect(
        (await openDetails(page)).locator('[data-test="change-new"]'),
    ).toHaveText('01012344821');

    const viewer = await browser.newPage();
    await logIn(viewer, auditor, '4321', /\/activity$/);
    const mobile = await openDetails(viewer);
    await expect(mobile).toContainText('رقم الموبايل');
    await expect(mobile.locator('[data-test="change-hidden"]')).toHaveText(
        'مخفي',
    );
    await expect(
        viewer.locator('[data-test="activity-details"]'),
    ).not.toContainText('01012344821');
    await viewer.close();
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
