import type { Browser, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * Search and copy (T-013; PRD 02 D2-5 – D2-8, D2-17, D2-27 – D2-32, D2-42,
 * D2-53, D2-57). The live test needs Reverb running next to the app
 * (`php artisan reverb:start`). Every entry saved here starts its name with
 * «تجربة آلية»; the global teardown removes them.
 */

/** A logged-in page of its own browser session. */
async function open(browser: Browser, username: string): Promise<Page> {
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
    await page.locator('#password').fill('1234');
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

/** Saves a customer today with these photo numbers, by default all of them. */
async function saveEntry(
    page: Page,
    name: string,
    numbers: string[],
    photos = numbers.length,
): Promise<void> {
    await page.goto('/entries/create');

    for (let count = 1; count < photos; count++) {
        await page.locator('[data-test="photo-count-more"]').click();
    }

    await page.locator('[data-test="field-name"]').fill(name);
    await page.locator('[data-test="save"]').click();
    await page.locator('[data-test="confirm-save"]').click();
    await expect(page.locator('[data-test="saved-message"]')).toBeVisible();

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

const field = (page: Page, name: string): Locator =>
    page.locator(`[data-test="search-${name}"]`);

const resultOf = (page: Page, name: string): Locator =>
    page.locator('[data-test="search-result"]', { hasText: name });

const badge = (result: Locator): Locator =>
    result.locator('[data-test="print-status-badge"]');

const control = (result: Locator): Locator =>
    result.locator('[data-test="print-control"]');

const toast = (page: Page, text: string): Locator =>
    page.locator('[data-sonner-toast]', { hasText: text });

test('finds a number, copies the name exactly and changes nothing', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    const [number] = testNumbers();
    await saveEntry(staff, name, [number]);

    await staff.goto('/search');
    const result = resultOf(staff, name);

    for (const typed of [number.slice(1), `img_${number}.JPG`]) {
        await field(staff, 'photo-number').fill(typed);
        await expect(staff.locator('[data-test="results-count"]')).toHaveText(
            'نتيجة واحدة',
        );
        await expect(result).toBeVisible();
    }

    const copy = result.locator('[data-test="field-name"] [data-test="copy"]');
    await copy.click();
    await expect(copy).toHaveText('تم النسخ');
    await expect(toast(staff, 'تم نسخ «الاسم»')).toBeVisible();

    // Pasted into a text field, as into Photoshop.
    await field(staff, 'name').focus();
    await staff.keyboard.press('ControlOrMeta+V');
    await expect(field(staff, 'name')).toHaveValue(name);

    await staff.reload();
    await expect(badge(result)).toHaveText('لم تُطبع');
});

test('a copy that fails shows the error and selects the text', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, testNumbers());
    await staff.goto('/search');
    await field(staff, 'name').fill(name);
    await staff.evaluate(() => {
        navigator.clipboard.writeText = () => Promise.reject(new Error());
    });

    const copy = resultOf(staff, name).locator(
        '[data-test="field-name"] [data-test="copy"]',
    );
    await copy.click();

    await expect(toast(staff, 'النص ما اتنسخش، حاول تاني')).toBeVisible();
    await expect(copy).toHaveText('نسخ');
    expect(await staff.evaluate(() => getSelection()?.toString())).toBe(name);
});

test('an entry printed in the ready list and set back from search is ready again', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, testNumbers());

    await staff.goto('/entries/ready');
    const row = staff.locator('[data-test="ready-row"]', { hasText: name });
    await control(row).click();
    await expect(badge(row)).toHaveText('تمت الطباعة');
    await staff.reload();
    await expect(staff.locator('[data-test="ready-count"]')).toBeVisible();
    await expect(row).toHaveCount(0);

    await staff.goto('/search');
    await field(staff, 'name').fill(name);
    const result = resultOf(staff, name);
    await expect(badge(result)).toHaveText('تمت الطباعة');
    await control(result).click();
    await expect(badge(result)).toHaveText('لم تُطبع');

    await staff.goto('/entries/ready');
    await expect(badge(row)).toHaveText('لم تُطبع');
});

test('several photos: marked in the dialog, and gone once the filter no longer fits', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, testNumbers(3));
    await staff.goto('/search?status=not_printed');
    await field(staff, 'name').fill(name);
    const result = resultOf(staff, name);
    const save = staff.locator('[data-test="printed-photos-save"]');

    await control(result).click();
    await staff.getByRole('checkbox').nth(1).click();
    await staff.getByRole('checkbox').nth(2).click();
    await save.click();
    await expect(result).toContainText('طُبع 1 من 3');
    await expect(badge(result)).toHaveText('لم تُطبع');

    await control(result).click();
    await save.click();
    await expect(result).toHaveCount(0);
    await expect(staff.locator('[data-test="search-empty"]')).toBeVisible();
    await expect(staff).toHaveURL(/status=not_printed/);

    await staff.locator('[data-test="search-status"]').click();
    await staff.getByRole('option', { name: 'تمت الطباعة' }).click();
    await expect(badge(result)).toHaveText('تمت الطباعة');
});

test('an entry missing a number is found as waiting, without a print control', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, testNumbers(), 3);
    await staff.goto(`/search?status=waiting&name=${encodeURIComponent(name)}`);

    const result = resultOf(staff, name);
    await expect(result.locator('[data-test="result-waiting"]')).toHaveText(
        'في انتظار رقم الصورة (1 من 3)',
    );
    await expect(control(result)).toHaveCount(0);
    await expect(badge(result)).toHaveCount(0);
});

test('an open result changes live when it is printed on another screen', async ({
    browser,
}) => {
    const [staff, other] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const name = testName();
    await saveEntry(staff, name, testNumbers());
    const address = `/search?name=${encodeURIComponent(name)}`;
    const joined = joinedEntries(other);
    await other.goto(address);
    await joined;

    await staff.goto(address);
    await control(resultOf(staff, name)).click();
    await expect(badge(resultOf(other, name))).toHaveText('تمت الطباعة');
});

test('dates, older results and the sort are kept together', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    await staff.goto('/search');
    const title = staff.locator('[data-test="results-title"]');
    const older = staff.locator('[data-test="show-older"]');

    await staff.locator('[data-test="search-sort"]').click();
    await staff.getByRole('option', { name: 'الأقدم أولاً' }).click();
    await staff.locator('[data-test="period-yesterday"]').click();
    await expect(staff).toHaveURL(/\?period=yesterday&sort=oldest$/);
    await expect(title).toHaveText('النتائج في الفترة المختارة');
    await expect(older).toHaveCount(0);

    await staff.locator('[data-test="period-custom"]').click();
    await expect(field(staff, 'from')).toHaveValue('');
    await field(staff, 'from').fill('2001-02-03');
    await field(staff, 'to').fill('2001-02-04');
    await expect(staff).toHaveURL(
        /\?from=2001-02-03&sort=oldest&to=2001-02-04$/,
    );
    await field(staff, 'to').fill('2001-02-01');
    await expect(staff.locator('[data-test="filter-error"]')).toHaveText(
        'تاريخ (من) لازم يكون قبل (إلى) أو نفس اليوم.',
    );
    await expect(title).toHaveText('نتائج النهاردة');

    await staff.locator('[data-test="period-custom"]').click();
    await expect(staff).toHaveURL(/\/search\?sort=oldest$/);
    await older.click();
    await expect(title).toHaveText('كل النتائج');

    await staff.locator('[data-test="nav-search.index"]').click();
    await expect(staff).toHaveURL(/\/search$/);
    await expect(title).toHaveText('نتائج النهاردة');
});

test('a name searches all days until it is cleared', async ({ browser }) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveEntry(staff, name, testNumbers());
    await staff.goto('/search');
    const title = staff.locator('[data-test="results-title"]');
    const older = staff.locator('[data-test="show-older"]');
    await expect(title).toHaveText('نتائج النهاردة');

    await field(staff, 'name').fill(name);
    await expect(title).toHaveText('كل النتائج');
    await expect(older).toHaveCount(0);
    await expect(resultOf(staff, name)).toBeVisible();

    await staff.locator('[data-test="period-yesterday"]').click();
    await expect(title).toHaveText('النتائج في الفترة المختارة');
    await expect(resultOf(staff, name)).toHaveCount(0);
    await staff.locator('[data-test="period-yesterday"]').click();
    await expect(title).toHaveText('كل النتائج');

    await field(staff, 'name').fill('');
    await expect(title).toHaveText('نتائج النهاردة');
    await expect(older).toBeVisible();
});

test('the header of a full result is on one line at 1280 px and wraps on a phone', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    // Four digits, as in the design: longer numbers don't fit on one line.
    const first = 1000 + Math.floor(Math.random() * 8000);
    await saveEntry(
        staff,
        name,
        [0, 1, 2].map((index) => String(first + index)),
    );
    const address = `/search?name=${encodeURIComponent(name)}`;
    const result = resultOf(staff, name);

    // Two of its three photos printed, then a fourth photo to wait for.
    await staff.goto(address);
    await control(result).click();
    await staff.getByRole('checkbox').nth(2).click();
    await staff.locator('[data-test="printed-photos-save"]').click();
    await expect(result).toContainText('طُبع 2 من 3');
    await result.locator('[data-test="edit-entry"]').click();
    await staff.locator('[data-test="photo-count-more"]').click();
    await staff.locator('[data-test="save"]').click();
    await staff.locator('[data-test="confirm-save"]').click();
    await expect(staff.locator('[data-test="saved-message"]')).toBeVisible();

    // Eleven minutes later on the screen. No live update from another test
    // may start them again, nor a new day.
    await staff.routeWebSocket(/\/app\//, () => {});
    await staff.clock.install({ time: new Date('2027-01-02T12:00:00Z') });
    await staff.setViewportSize({ width: 1280, height: 900 });
    await staff.goto(address);
    await expect(result).toContainText('طُبع 2 من 4');
    await staff.clock.fastForward('11:00');
    const locked = result.locator('[data-test="edit-locked"]');
    await expect(locked).toHaveText('التعديل لصاحب الاستوديو');

    const middle = async (part: Locator): Promise<number> => {
        const box = (await part.boundingBox())!;

        return box.y + box.height / 2;
    };
    const entered = result.locator('[data-test="result-entered"]');
    const apart = async (part: Locator): Promise<number> =>
        Math.abs((await middle(part)) - (await middle(entered)));
    expect(await apart(control(result))).toBeLessThan(5);
    expect(await apart(locked)).toBeLessThan(5);

    await staff.setViewportSize({ width: 390, height: 844 });
    expect(await apart(control(result))).toBeGreaterThan(20);
    expect(
        await staff.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
});
