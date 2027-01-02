import { execFileSync } from 'node:child_process';
import type { Browser, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The "ready for printing" list (T-012; PRD 02 D2-15, D2-18, D2-51 – D2-53,
 * D2-56). The live test needs Reverb running next to the app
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

/** Saves a customer with all their photo numbers, so they are ready today. */
async function saveReady(page: Page, name: string, photos = 1): Promise<void> {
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

    for (let index = 0; index < photos; index++) {
        await page
            .locator('[data-test="photo-number-number"]')
            .nth(index)
            .fill(`0${String(Date.now()).slice(-7)}${index}`);
    }

    await page.locator('[data-test="add-save"]').click();
    await expect(
        page.locator('[data-test="waiting-row"]', { hasText: name }),
    ).toHaveCount(0);
}

/**
 * Moves these customers to a past day only this run uses, so a test that
 * changes a whole day touches no one else's data.
 */
function moveToOwnDay(names: string[]): string {
    const random = (to: number): string =>
        String(Math.floor(Math.random() * to) + 1).padStart(2, '0');
    const day = `19${Math.floor(Math.random() * 28) + 71}-${random(12)}-${random(28)}`;

    if (!names.every((name) => /^تجربة آلية [\u0600-\u06FF]+$/.test(name))) {
        throw new Error('Only customers of the tests may be moved.');
    }

    execFileSync('php', [
        'artisan',
        'tinker',
        '--execute',
        `$ids = App\\Models\\Entry::query()->whereIn('name', ${JSON.stringify(names).replaceAll('"', "'")})->pluck('id');
         App\\Models\\PhotoNumber::query()->whereIn('entry_id', $ids)->update(['created_at' => '${day} 12:00:00']);`,
    ]);

    return day;
}

const rowOf = (page: Page, name: string): Locator =>
    page.locator('[data-test="ready-row"]', { hasText: name });

const badge = (row: Locator): Locator =>
    row.locator('[data-test="print-status-badge"]');

const control = (row: Locator): Locator =>
    row.locator('[data-test="print-control"]');

test('an entry marked printed stays, can be set back, and is gone after a refresh', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveReady(staff, name);
    await staff.goto('/entries/ready');

    const row = rowOf(staff, name);
    await expect(badge(row)).toHaveText('لم تُطبع');

    await control(row).click();
    await expect(badge(row)).toHaveText('تمت الطباعة');
    await control(row).click();
    await expect(badge(row)).toHaveText('لم تُطبع');
    await control(row).click();
    await expect(badge(row)).toHaveText('تمت الطباعة');

    await staff.reload();
    await expect(staff.locator('[data-test="ready-count"]')).toBeVisible();
    await expect(row).toHaveCount(0);
});

test('an entry appears live once it has its number, and leaves when printed on another screen', async ({
    browser,
}) => {
    const [staff, other] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const joined = joinedEntries(other);
    await other.goto('/entries/ready');
    await joined;

    const name = testName();
    await saveReady(staff, name);
    await expect(rowOf(other, name)).toBeVisible();

    await staff.goto('/entries/ready');
    await control(rowOf(staff, name)).click();
    await expect(badge(rowOf(staff, name))).toHaveText('تمت الطباعة');
    await expect(rowOf(other, name)).toHaveCount(0);
    // The one who printed it still sees it after the same live update.
    await expect(rowOf(staff, name)).toBeVisible();
});

test('several photos: the row stays with its count until all are printed', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveReady(staff, name, 3);
    await staff.goto(`/entries/ready?day=${moveToOwnDay([name])}`);

    const row = rowOf(staff, name);
    await control(row).click();
    const photos = staff.getByRole('checkbox');
    await photos.nth(1).click();
    await photos.nth(2).click();
    await staff.locator('[data-test="printed-photos-save"]').click();
    await expect(row).toContainText('طُبع 1 من 3');

    await staff.reload();
    await expect(row).toContainText('طُبع 1 من 3');
    await expect(badge(row)).toHaveText('لم تُطبع');

    await staff.locator('[data-test="mark-all"]').click();
    await staff.locator('[data-test="whole-list-confirm"]').click();
    await expect(badge(row)).toHaveText('تمت الطباعة');
    await expect(row).not.toContainText('طُبع 1 من 3');
});

test('the whole list is marked printed and set back, each after confirming', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const names = [testName(), testName()];

    for (const name of names) {
        await saveReady(staff, name);
    }

    await staff.goto(`/entries/ready?day=${moveToOwnDay(names)}`);
    const badges = staff.locator('[data-test="print-status-badge"]');
    const dialog = staff.locator('[data-test="whole-list-dialog"]');
    const toasts = staff.locator('[data-sonner-toast]');
    await expect(badges).toHaveText(['لم تُطبع', 'لم تُطبع']);

    await staff.locator('[data-test="mark-all"]').click();
    await expect(dialog).toContainText('تعليم عميلين «تمت الطباعة»؟');
    await staff.locator('[data-test="whole-list-cancel"]').click();
    await expect(badges).toHaveText(['لم تُطبع', 'لم تُطبع']);

    await staff.locator('[data-test="mark-all"]').click();
    await staff.locator('[data-test="whole-list-confirm"]').click();
    await expect(badges).toHaveText(['تمت الطباعة', 'تمت الطباعة']);
    await expect(toasts.first()).toContainText('تم تعليم عميلين «تمت الطباعة»');
    await expect(staff.locator('[data-test="mark-all"]')).toBeDisabled();

    await staff.locator('[data-test="set-all-back"]').click();
    await staff.locator('[data-test="whole-list-confirm"]').click();
    await expect(badges).toHaveText(['لم تُطبع', 'لم تُطبع']);
    await expect(staff.locator('[data-test="set-all-back"]')).toHaveCount(0);
});

test('on a phone the two whole-list buttons are side by side', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    const name = testName();
    await saveReady(staff, name);
    await staff.goto(`/entries/ready?day=${moveToOwnDay([name])}`);
    await control(rowOf(staff, name)).click();

    const back = staff.locator('[data-test="set-all-back"]');
    const mark = staff.locator('[data-test="mark-all"]');
    await expect(back).toHaveCSS('font-size', '16px');
    await expect(mark).toHaveCSS('font-size', '16px');

    for (const width of [390, 375]) {
        await staff.setViewportSize({ width, height: 844 });
        await expect(back).toHaveCSS('font-size', '14px');
        await expect(mark).toHaveCSS('font-size', '14px');
        expect((await mark.boundingBox())?.y).toBe(
            (await back.boundingBox())?.y,
        );
        expect(
            await staff.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
    }
});

test('a message is as wide as its text, and wraps only when the screen is too narrow (T-053)', async ({
    browser,
}) => {
    const [staff, other] = await Promise.all([
        open(browser, 'test-staff'),
        open(browser, 'test-staff'),
    ]);
    const names = [testName(), testName()];

    for (const name of names) {
        await saveReady(staff, name);
    }

    const day = moveToOwnDay(names);
    // No live updates reach this screen, so it doesn't see the other's change.
    await staff.routeWebSocket(/\/app\//, () => {});
    await staff.goto(`/entries/ready?day=${day}`);
    await other.goto(`/entries/ready?day=${day}`);
    await control(rowOf(other, names[0])).click();
    await expect(badge(rowOf(other, names[0]))).toHaveText('تمت الطباعة');

    const toast = staff.locator('[data-sonner-toast]');
    const text = toast.locator('[data-title]');
    const lines = () =>
        text.evaluate((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);

            return new Set(
                [...range.getClientRects()].map(({ top }) => Math.round(top)),
            ).size;
        });

    await staff.locator('[data-test="mark-all"]').click();
    await staff.locator('[data-test="whole-list-confirm"]').click();
    await expect(toast).toHaveText(
        'تم تعليم عميل واحد «تمت الطباعة». عميل واحد اتغيّر من مستخدم تاني، فما اتغيّرش هنا.',
    );
    // The mouse over it keeps it on the screen.
    await toast.hover();
    expect(await lines()).toBe(1);
    expect((await toast.boundingBox())?.x).toBe(20);

    // Narrower than the text: it wraps, 20 px from both edges.
    await staff.setViewportSize({ width: 601, height: 720 });
    await expect.poll(lines).toBe(2);
    const wrapped = (await toast.boundingBox())!;
    expect(wrapped.x).toBe(20);
    expect(wrapped.width).toBe(561);

    await staff.setViewportSize({ width: 1280, height: 720 });
    await toast.getByRole('button').click();
    await expect(toast).toHaveCount(0);

    // A short one keeps its size, and what is on its line can still be pressed.
    await staff.locator('[data-test="set-all-back"]').click();
    await staff.locator('[data-test="whole-list-confirm"]').click();
    await expect(toast).toHaveText('تم رجوع عميل واحد لـ «لم تُطبع»');
    await toast.hover();
    const short = (await toast.boundingBox())!;
    expect(short.x).toBe(20);
    expect(short.width).toBeLessThan(300);

    const account = staff.locator('[data-test="sidebar-menu-button"]');
    const button = (await account.boundingBox())!;
    expect(button.y).toBeLessThan(short.y + short.height);
    expect(button.y + button.height).toBeGreaterThan(short.y);
    await account.click();
    await expect(staff.locator('[data-test="logout-button"]')).toBeVisible();
    await expect(toast).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
    test(`the close button of a message is a ghost button (${colorScheme}, T-054)`, async ({
        browser,
    }) => {
        const staff = await open(browser, 'test-staff');
        await staff.emulateMedia({ colorScheme });
        const name = testName();
        await saveReady(staff, name);
        await staff.goto(`/entries/ready?day=${moveToOwnDay([name])}`);
        await staff.locator('[data-test="mark-all"]').click();
        await staff.locator('[data-test="whole-list-confirm"]').click();

        const toast = staff.locator('[data-sonner-toast]');
        await expect(toast).toBeVisible();
        await expect(staff.locator('[data-sonner-toaster]')).toHaveAttribute(
            'data-sonner-theme',
            colorScheme,
        );

        // The theme's colours, as the browser writes them.
        const theme = await toast.evaluate((element) => {
            const probe = document.createElement('i');
            probe.style.background = 'var(--accent)';
            probe.style.color = 'var(--card-foreground)';
            element.append(probe);
            const { backgroundColor, color } = getComputedStyle(probe);
            probe.remove();

            return { accent: backgroundColor, text: color };
        });

        // The mouse over the text keeps the message on the screen.
        await toast.locator('[data-title]').hover();
        const close = toast.getByRole('button');
        await expect(close).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(close).toHaveCSS('color', theme.text);

        await close.hover();
        await expect(close).toHaveCSS('background-color', theme.accent);
        await expect(close).toHaveCSS('color', theme.text);
    });
}

test('the day and the sort are kept together, and a future day opens today', async ({
    browser,
}) => {
    const staff = await open(browser, 'test-staff');
    await staff.goto('/entries/ready?day=2999-01-01');

    const today = staff.locator('[data-test="ready-today"]');
    const date = staff.locator('[data-test="ready-date"]');
    await expect(today).toHaveAttribute('aria-pressed', 'true');

    await staff.locator('[data-test="ready-sort"]').click();
    await staff.getByRole('option', { name: 'الأحدث أولاً' }).click();
    await date.fill('2001-02-03');
    await expect(staff).toHaveURL(/day=2001-02-03&sort=newest$/);
    await expect(staff.locator('[data-test="ready-empty"]')).toBeVisible();
    await expect(today).toHaveAttribute('aria-pressed', 'false');

    await today.click();
    await expect(staff).toHaveURL(/\/entries\/ready\?sort=newest$/);

    await staff.locator('[data-test="nav-entries.ready"]').click();
    await expect(staff).toHaveURL(/\/entries\/ready$/);
    await expect(staff.locator('[data-test="ready-sort"]')).toContainText(
        'الأقدم أولاً',
    );
});
