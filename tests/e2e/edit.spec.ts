import type { Browser, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The edit screen (T-014; PRD 02 D2-4, D2-10, D2-35 – D2-37, D2-44, D2-59).
 * The live test needs Reverb running next to the app
 * (`php artisan reverb:start`). Every entry saved here starts its name with
 * «تجربة آلية»; the global teardown removes them.
 */

/** A logged-in page of its own browser session. */
async function open(
    browser: Browser,
    username: string,
    live = true,
    secret = username === 'test' ? 'password' : '1234',
): Promise<Page> {
    const context = await browser.newContext();
    const page = await context.newPage();

    if (!live) {
        // The socket opens and never answers: no live update arrives.
        await page.routeWebSocket(/\/app\//, () => {});
    }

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

const ARABIC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';

/** A name only this test run uses: Arabic letters, as D1-11 allows. */
function testName(): string {
    const letters = Array.from(
        { length: 8 },
        () => ARABIC[Math.floor(Math.random() * ARABIC.length)],
    ).join('');

    return `تجربة آلية ${letters}`;
}

/** Saves a customer today and adds these photo numbers. */
async function saveEntry(
    page: Page,
    name: string,
    numbers: string[],
    photos = Math.max(numbers.length, 1),
): Promise<void> {
    await page.goto('/entries/create');

    for (let count = 1; count < photos; count++) {
        await page.locator('[data-test="photo-count-more"]').click();
    }

    await page.locator('[data-test="field-name"]').fill(name);
    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
    await expect(page.locator('[data-test="saved-message"]')).toBeVisible();

    if (numbers.length === 0) {
        return;
    }

    await page.goto('/entries/waiting');
    await page
        .locator('[data-test="waiting-row"]', { hasText: name })
        .locator('[data-test="waiting-add"]')
        .click();

    for (const [index, number] of numbers.entries()) {
        await page
            .locator('[data-test="photo-number-number"]')
            .nth(index)
            .fill(number);
    }

    await page.locator('[data-test="add-save"]').click();
    await expect(page.locator('[data-test="add-save"]')).toHaveCount(0);
}

/** Photo numbers only this test run uses, one after the other. */
function testNumbers(count = 1): string[] {
    const first = Math.floor(Math.random() * 1e8);

    return Array.from(
        { length: count },
        (_, index) => `9${String(first).padStart(8, '0')}${index}`,
    );
}

// Search shows the saved texts under the same names, not in an input.
const field = (page: Page, name: string): Locator =>
    page.locator(`input[data-test="field-${name}"]`);

const waitingRow = (page: Page, name: string): Locator =>
    page.locator('[data-test="waiting-row"]', { hasText: name });

const saved = (page: Page): Locator =>
    page.locator('[data-test="saved-message"]');

const changed = (page: Page): Locator =>
    page.locator('[data-test="entry-changed"]');

/** Opens the edit screen from search, as a user does. */
async function edit(page: Page, name: string): Promise<void> {
    await page.goto(`/search?name=${encodeURIComponent(name)}`);
    await page
        .locator('[data-test="search-result"]', { hasText: name })
        .locator('[data-test="edit-entry"]')
        .click();
    await expect(field(page, 'name')).toHaveValue(name);
}

async function save(page: Page): Promise<void> {
    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
}

test('staff correct a new entry from the waiting list and go back to it', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, []);
    await staff.goto('/entries/waiting?sort=oldest');
    await waitingRow(staff, name).locator('[data-test="edit-entry"]').click();

    await expect(staff.locator('[data-test="edit-window"]')).toContainText(
        'تقدر تعدّل البيانات دي لحد',
    );
    await expect(staff.locator('[data-test="save"]')).toBeDisabled();
    await field(staff, 'name').fill(`${name} جديد`);
    await save(staff);
    await expect(saved(staff)).toContainText('تم حفظ التعديلات');
    await expect(changed(staff)).toHaveCount(0);

    await staff.locator('[data-test="back"]').click();
    await expect(staff).toHaveURL(/\/entries\/waiting\?sort=oldest$/);
    await expect(waitingRow(staff, `${name} جديد`)).toBeVisible();
});

test('«البحث» is marked in the menu, opened from search or the waiting list (T-058)', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    const marked = staff.locator('a[data-test^="nav-"][data-active="true"]');
    await saveEntry(staff, name, []);

    await edit(staff, name);
    await expect(marked).toHaveText(['البحث']);

    await staff.goto('/entries/waiting');
    await expect(marked).toHaveText(['في انتظار رقم الصورة']);
    await waitingRow(staff, name).locator('[data-test="edit-entry"]').click();
    await expect(field(staff, 'name')).toHaveValue(name);
    await expect(marked).toHaveText(['البحث']);
});

test("the header's arrow points to the page's name in both languages (T-059)", async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, []);
    await edit(staff, name);
    const arrow = staff.locator('[data-slot="breadcrumb-separator"] svg');

    // The icon points right, so it is turned round in Arabic only.
    await expect(arrow).toHaveCSS('rotate', '180deg');

    // The language changes on this page only: other tests use the same
    // staff account, so nothing is saved.
    await staff.route('**/preferences/locale', (route) => route.abort());
    await staff.locator('[data-test="sidebar-menu-button"]').click();
    await staff.locator('[data-test="language-en"]').click();
    await expect(staff.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(arrow).toHaveCSS('rotate', 'none');
});

test('in the review dialog a value of digits starts where the name starts (T-060)', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, []);
    await edit(staff, name);
    await field(staff, 'extra_2').fill('2026/2027');
    await staff.locator('[data-test="save"]').click();

    /** Where the text itself ends on the right, not its box. */
    const start = (of: string) =>
        staff.locator(`[data-test="confirm-${of}"]`).evaluate((value) => {
            const text = document.createRange();
            text.selectNodeContents(value);

            return Math.round(text.getBoundingClientRect().right);
        });
    await expect(staff.locator('[data-test="confirm-extra_2"]')).toHaveText(
        '2026/2027',
    );
    expect(
        Math.abs((await start('extra_2')) - (await start('name'))),
    ).toBeLessThanOrEqual(1);
});

test('without "See customer mobile" the other fields fill the row (T-061)', async ({
    browser,
}) => {
    const stamp = Date.now();
    const roleName = `e2e-role-edit-${stamp}`;
    const username = `e2e-edit-${stamp}`;
    const [admin, staff] = await Promise.all([
        open(browser, 'test-admin', true, 'password'),
        open(browser, 'test-staff'),
    ]);
    const name = testName();
    await saveEntry(staff, name, []);
    await edit(staff, name);

    /** The fields' widths at 1280 px, and whether the last ones are level. */
    const widths = async (page: Page, names: string[]) => {
        await page.setViewportSize({ width: 1280, height: 900 });
        const boxes = await Promise.all(
            names.map((of) => field(page, of).boundingBox()),
        );
        expect(new Set(boxes.slice(1).map((box) => box!.y)).size).toBe(1);

        return boxes.map((box) => box!.width);
    };
    const gap = 16;

    // With the mobile, the three fields share the row.
    const three = await widths(staff, ['name', 'extra_1', 'extra_2', 'mobile']);
    expect(three[1] + three[2] + three[3] + 2 * gap).toBeCloseTo(three[0], 0);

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
    await admin.locator('[id="permission-entries.edit_any"]').click();
    const savedRole = admin.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/permissions'),
    );
    await admin.locator('[data-test="save-permissions"]').click();
    await savedRole;

    await admin.goto('/accounts');
    await admin.locator('[data-test="create-account"]').click();
    await admin.locator('#account-name').fill('محرر تجربة');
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

    const page = await open(browser, username, true, '4321');
    await page.goto(new URL(staff.url()).pathname);
    await expect(field(page, 'name')).toHaveValue(name);
    await expect(field(page, 'mobile')).toHaveCount(0);

    const two = await widths(page, ['name', 'extra_1', 'extra_2']);
    expect(two[1] + two[2] + gap).toBeCloseTo(two[0], 0);

    // On a phone each field has its own row.
    await page.setViewportSize({ width: 390, height: 844 });
    const phone = await Promise.all(
        ['name', 'extra_1', 'extra_2'].map((of) =>
            field(page, of).boundingBox(),
        ),
    );
    expect(new Set(phone.map((box) => box!.width)).size).toBe(1);
    expect(new Set(phone.map((box) => box!.y)).size).toBe(3);
});

test('leaving with unsaved changes asks first', async ({ browser }) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, []);
    await edit(staff, name);
    await field(staff, 'name').fill(`${name} جديد`);

    await staff.locator('[data-test="back"]').click();
    await staff.locator('[data-test="leave-stay"]').click();
    await expect(field(staff, 'name')).toHaveValue(`${name} جديد`);

    await staff.locator('[data-test="back"]').click();
    await staff.locator('[data-test="leave-go"]').click();
    await expect(staff).toHaveURL(/\/search\?name=/);
    await expect(
        staff.locator('[data-test="search-result"] [data-test="field-name"]'),
    ).toContainText(name);
    await expect(staff.getByText(`${name} جديد`)).toHaveCount(0);
});

test('the second of two saves is refused and shows the first', async ({
    browser,
}) => {
    const [owner, staff] = await Promise.all([
        open(browser, 'test'),
        open(browser, 'test-staff', false),
    ]);
    const name = testName();
    await saveEntry(staff, name, []);
    await edit(staff, name);
    await edit(owner, name);

    await field(owner, 'extra_1').fill('من صاحب الاستوديو');
    await save(owner);
    await expect(saved(owner)).toBeVisible();

    await field(staff, 'extra_1').fill('من الموظف');
    await save(staff);
    await expect(changed(staff)).toContainText('البيانات اتغيّرت');
    await expect(field(staff, 'extra_1')).toHaveValue('من صاحب الاستوديو');

    await field(staff, 'extra_1').fill('من الموظف');
    await save(staff);
    await expect(saved(staff)).toBeVisible();
    await staff.reload();
    await expect(field(staff, 'extra_1')).toHaveValue('من الموظف');
});

test("another person's save shows at once on the open screen", async ({
    browser,
}) => {
    const [owner, staff] = await Promise.all([
        open(browser, 'test'),
        open(browser, 'test-staff'),
    ]);
    const name = testName();
    await saveEntry(staff, name, []);
    await edit(owner, name);
    await edit(staff, name);
    const joined = joinedEntries(staff);
    await staff.reload();
    await joined;
    await field(staff, 'name').fill('اسم متحفظش');

    await field(owner, 'extra_1').fill('من صاحب الاستوديو');
    await save(owner);

    await expect(changed(staff)).toBeVisible();
    await expect(field(staff, 'extra_1')).toHaveValue('من صاحب الاستوديو');
    await expect(field(staff, 'name')).toHaveValue(name);
});

test('the owner raises the number of photos: the entry waits again', async ({
    browser,
}) => {
    const owner = await open(browser, 'test');
    const name = testName();
    await saveEntry(owner, name, testNumbers());
    await owner.goto('/entries/ready');
    const ready = owner.locator('[data-test="ready-row"]', { hasText: name });
    await expect(ready).toBeVisible();

    await edit(owner, name);
    await owner.locator('[data-test="photo-count-more"]').click();
    await save(owner);
    await expect(saved(owner)).toBeVisible();

    await owner.goto('/entries/waiting');
    await expect(waitingRow(owner, name)).toBeVisible();
    await owner.goto('/entries/ready');
    await expect(owner.locator('[data-test="ready-count"]')).toBeVisible();
    await expect(ready).toHaveCount(0);
});

test('the owner saves the last number and both photos printed at once (T-062)', async ({
    browser,
}) => {
    const owner = await open(browser, 'test');
    const name = testName();
    const [first, last] = testNumbers(2);
    await saveEntry(owner, name, [first], 2);

    await edit(owner, name);
    const mark = owner.locator('[data-test="set-printed"]');
    await expect(mark).toHaveCount(1);
    await expect(mark).toBeDisabled();

    await owner.locator('[data-test="photo-number-number"]').nth(1).fill(last);
    await expect(mark).toHaveCount(2);
    await mark.nth(0).click();
    await mark.nth(1).click();
    await save(owner);

    await expect(saved(owner)).toBeVisible();
    await expect(owner.locator('[data-test="print-status-badge"]')).toHaveText(
        'تمت الطباعة',
    );
});
