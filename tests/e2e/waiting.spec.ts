import type { Browser, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The "waiting for photo number" list (T-011; PRD 02 D2-1 – D2-3, D2-12 –
 * D2-16, D2-45, D2-50, D2-54). The live tests need Reverb running next to
 * the app (`php artisan reverb:start`). Every entry saved here starts its
 * name with «تجربة آلية»; the global teardown removes them, with the role
 * (`e2e-role-…`) and the account (`e2e-…`) of the last test.
 */

/** A logged-in page of its own browser session. */
async function open(
    browser: Browser,
    username: string,
    secret = '1234',
): Promise<Page> {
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
    await page.locator('#password').fill(secret);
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

/**
 * Holds back the answer to the page's first live reload, as the server gave
 * it, until `release` is called (T-050).
 */
async function holdFirstLiveAnswer(
    page: Page,
): Promise<{ held: Promise<void>; release: () => Promise<void> }> {
    let answered = (): void => {};
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (answered = resolve));
    const released = new Promise<void>((resolve) => (release = resolve));
    let first = true;

    await page.route(
        (url) => url.pathname === '/entries/waiting',
        async (route) => {
            if (!first || !route.request().headers()['x-live-update']) {
                return route.fallback();
            }

            first = false;
            const response = await route.fetch();
            answered();
            await released;
            // The page may have dropped the reload by now.
            await route.fulfill({ response }).catch(() => {});
        },
    );

    return {
        held,
        release: async () => {
            release();
            // Time for the late answer to reach the screen.
            await page.waitForTimeout(1500);
        },
    };
}

test('a late live answer does not take away the customer saved after it (T-050)', async ({
    browser,
}) => {
    const [staff, other] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const [first, second] = [testName(), testName()];
    await openList(staff);
    const { held, release } = await holdFirstLiveAnswer(staff);

    await saveCustomer(other, first);
    await held;
    await saveCustomer(other, second);
    await release();

    await expect(rowOf(staff, first)).toBeVisible();
    await expect(rowOf(staff, second)).toBeVisible();
});

test('a late live answer does not bring back a customer who got their number (T-050)', async ({
    browser,
}) => {
    const [staff, other] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const [numbered, arrived] = [testName(), testName()];
    await saveCustomer(other, numbered);
    await openList(staff);

    const row = rowOf(staff, numbered);
    await row.locator('[data-test="waiting-add"]').click();
    await field(staff).fill(testNumber());
    const { held, release } = await holdFirstLiveAnswer(staff);

    await saveCustomer(other, arrived);
    await held;
    await staff.locator('[data-test="add-save"]').click();
    await expect(row).toHaveCount(0);
    await release();

    await expect(row).toHaveCount(0);
    await expect(rowOf(staff, arrived)).toBeVisible();
});

test('the menu opens the list with what was saved after the mouse passed over it (T-050)', async ({
    browser,
}) => {
    const [staff, other] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const name = testName();
    const link = staff.locator('[data-test="nav-entries.waiting"]');
    await staff.goto('/entries/ready');
    await staff.waitForLoadState('networkidle');
    await link.hover();
    await staff.waitForTimeout(1000);
    await staff.mouse.move(800, 600);

    await saveCustomer(other, name);
    await link.click();

    await expect(staff).toHaveURL(/\/entries\/waiting$/);
    await expect(rowOf(staff, name)).toBeVisible();
});

/**
 * While staff are on another page, one customer is saved and another gets
 * their last number. Back in the list through the browser's own button, staff
 * see both without another live update (T-051).
 */
for (const button of ['Back', 'Forward'] as const) {
    test(`the browser's ${button} button shows the list as it is now (T-051)`, async ({
        browser,
    }) => {
        const [staff, other] = await Promise.all([
            open(browser, 'test-staff'),
            open(browser, 'test-staff'),
        ]);
        const [numbered, arrived] = [testName(), testName()];
        await saveCustomer(other, numbered);

        if (button === 'Forward') {
            await staff.goto('/entries/ready');
            await staff.locator('[data-test="nav-entries.waiting"]').click();
        } else {
            await staff.goto('/entries/waiting');
        }

        await expect(rowOf(staff, numbered)).toBeVisible();

        if (button === 'Forward') {
            await staff.goBack();
        } else {
            await staff.locator('[data-test="nav-entries.ready"]').click();
        }

        await expect(staff).toHaveURL(/\/entries\/ready$/);

        await other.goto('/entries/waiting');
        await rowOf(other, numbered)
            .locator('[data-test="waiting-add"]')
            .click();
        await field(other).fill(testNumber());
        await other.locator('[data-test="add-save"]').click();
        await expect(rowOf(other, numbered)).toHaveCount(0);
        await saveCustomer(other, arrived);

        const refreshed = staff.waitForRequest(
            (request) =>
                new URL(request.url()).pathname === '/entries/waiting' &&
                request.headers()['x-inertia'] === 'true' &&
                // Not a live update: another test may save at the same time.
                !request.headers()['x-live-update'],
        );
        await (button === 'Forward' ? staff.goForward() : staff.goBack());

        await refreshed;
        await expect(staff).toHaveURL(/\/entries\/waiting$/);
        await expect(rowOf(staff, arrived)).toBeVisible();
        await expect(rowOf(staff, numbered)).toHaveCount(0);

        // No step was added to the browser history.
        await (button === 'Forward' ? staff.goBack() : staff.goForward());
        await expect(staff).toHaveURL(/\/entries\/ready$/);
    });
}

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

test('a role without "See customer mobile" gets no mobile on the list (T-047)', async ({
    browser,
}) => {
    const stamp = Date.now();
    const roleName = `e2e-role-wait-${stamp}`;
    const username = `e2e-wait-${stamp}`;
    const [admin, staff] = await Promise.all([
        open(browser, 'test-admin', 'password'),
        open(browser, 'test-staff'),
    ]);
    const name = testName();
    await saveCustomer(staff, name);

    await admin.goto('/roles');
    await admin.locator('[data-test="create-role"]').click();
    await admin.locator('#role-name').fill(roleName);
    await admin
        .locator('[data-test="role-name-form"] button[type="submit"]')
        .click();
    await expect(
        admin
            .locator('[data-test="role-permissions"]')
            .getByRole('heading', { name: roleName }),
    ).toBeVisible();
    await admin.locator('[id="permission-photo_numbers.add"]').click();
    const saved = admin.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/permissions'),
    );
    await admin.locator('[data-test="save-permissions"]').click();
    await saved;

    await admin.goto('/accounts');
    await admin.locator('[data-test="create-account"]').click();
    await admin.locator('#account-name').fill('مصور تجربة');
    await admin.locator('#account-username').fill(username);
    await admin.locator('[data-test="account-role"]').click();
    await admin.getByRole('option', { name: roleName }).click();
    await admin.locator('#account-secret').fill('4321');
    await admin
        .locator('[data-test="create-account-form"] button[type="submit"]')
        .click();
    await expect(
        admin.locator(`[data-test="account-${username}"]`),
    ).toBeVisible();

    const page = await open(browser, username, '4321');
    await page.goto('/entries/waiting');
    const search = page.getByLabel('بحث بالاسم', { exact: true });
    const row = rowOf(page, name);

    await expect(search).toHaveAttribute('placeholder', 'اكتب الاسم');
    await search.fill(name);
    await expect(page.locator('[data-test="waiting-row"]')).toHaveCount(1);
    await expect(page.locator('[data-test="waiting-mobile"]')).toHaveCount(0);
    await expect(row).not.toContainText('4821');

    await row.locator('[data-test="waiting-add"]').click();
    await expect(page.getByRole('dialog')).toContainText(name);
    await expect(page.getByRole('dialog')).not.toContainText('4821');
    await page.keyboard.press('Escape');

    // The same at phone width, where each row stacks.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(row).toBeVisible();
    await expect(row).not.toContainText('4821');

    // The digits find nobody: no customer's name has them.
    await search.fill('01012344821');
    await expect(page.locator('[data-test="waiting-empty"]')).toContainText(
        'جرّب اسم تاني.',
    );
});
