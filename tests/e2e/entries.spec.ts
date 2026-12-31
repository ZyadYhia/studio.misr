import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The customer form (T-010; PRD 01 D1-2 – D1-38; PRD 02 D2-3, D2-49,
 * D2-50; design-system.md DS-22, DS-23, DS-29, DS-30, DS-34, DS-37, DS-45,
 * DS-46).
 * Uses the local / CI test accounts from DatabaseSeeder: `test-tablet`
 * ("عميل") and `test-staff`, PIN 1234.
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

type DialogWindow = Window & { dialogLooks?: string[] };

/**
 * Records every look the review dialog and its shade have from now on: open
 * or closing (`data-state`), and the dialog's text. A look that lasts one
 * frame is recorded too.
 */
async function watchDialog(page: Page): Promise<void> {
    await page.evaluate(() => {
        const looks: string[] = [];
        (window as DialogWindow).dialogLooks = looks;

        const look = () => {
            const dialog = document.querySelector<HTMLElement>(
                '[data-test="confirm-dialog"]',
            );
            const shade = document.querySelector<HTMLElement>(
                '[data-slot="alert-dialog-overlay"]',
            );
            const seen = [
                dialog && `dialog ${dialog.dataset.state}: ${dialog.innerText}`,
                shade && `shade ${shade.dataset.state}`,
            ];

            for (const one of seen) {
                if (one && !looks.includes(one)) {
                    looks.push(one);
                }
            }
        };

        look();
        new MutationObserver(look).observe(document, {
            attributes: true,
            characterData: true,
            childList: true,
            subtree: true,
        });
    });
}

const dialogLooks = (page: Page): Promise<string[]> =>
    page.evaluate(() => (window as DialogWindow).dialogLooks ?? []);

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

for (const [language, width, height] of [
    ['ar', 1024, 1180],
    ['en', 1024, 1180],
    // At phone width the English message takes two lines.
    ['en', 390, 844],
] as const) {
    test(`the message sits right next to its icon after a customer saves in ${language} at ${width} px`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height });
        await logIn(page, 'test-tablet');
        await expect(page).toHaveURL(/\/entries\/create$/);

        await page.locator(`[data-test="language-${language}"]`).click();
        await field(page, 'name').fill(testName());
        await page.locator('[data-test="save"]').click();
        await page.locator('[data-test="confirm-save"]').click();

        const message = page.locator('[data-test="saved-message"]');
        await expect(message).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

        // From the icon to where each line of the text is drawn (DS-37), not
        // to the box around it, which could be wider than the text.
        const gaps = await message.evaluate((alert) => {
            const text = document.createRange();
            text.selectNodeContents(
                alert.querySelector('[data-slot="alert-title"]')!,
            );
            const icon = alert.querySelector('svg')!.getBoundingClientRect();

            return Array.from(
                text.getClientRects(),
                (line) => icon.left - line.right,
            );
        });
        expect(gaps.length).toBeGreaterThan(0);

        for (const gap of gaps) {
            expect(gap).toBeGreaterThan(0);
            expect(gap).toBeLessThanOrEqual(16);
        }
    });
}

test('the language and theme switches have the tablet size in its header (DS-29)', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1024, height: 1180 });
    await logIn(page, 'test-tablet');
    await expect(page).toHaveURL(/\/entries\/create$/);

    for (const language of ['ar', 'en']) {
        await expect(
            page.locator(`[data-test="language-${language}"]`),
        ).toHaveCSS('font-size', '16px');
    }

    for (const theme of ['light', 'dark']) {
        const option = page.locator(`[data-test="theme-${theme}"]`);
        expect((await option.boundingBox())?.width).toBeCloseTo(52, 0);
    }

    // At phone width nothing leaves the screen.
    await page.setViewportSize({ width: 390, height: 844 });
    const header = page.locator('[data-test="tablet-header"]');
    expect(
        await header.evaluate((element) =>
            [element, ...element.querySelectorAll('*')].every((part) => {
                const { left, right } = part.getBoundingClientRect();

                return left >= 0 && right <= window.innerWidth;
            }),
        ),
    ).toBe(true);
});

test('the switches in the PC user menu keep the PC size (DS-29)', async ({
    page,
}) => {
    await logIn(page, 'test-staff');
    await expect(page).not.toHaveURL(/\/login$/);
    await page.locator('[data-test="sidebar-menu-button"]').click();

    for (const option of ['language-ar', 'theme-light']) {
        await expect(page.locator(`[data-test="${option}"]`)).toHaveCSS(
            'font-size',
            '14px',
        );
    }
});

for (const width of [1024, 390]) {
    test(`the tablet form title has the designed line height at ${width} px (DS-34)`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 1180 });
        await logIn(page, 'test-tablet');
        await expect(page).toHaveURL(/\/entries\/create$/);

        const title = page.locator('[data-test="entry-form"] h1');
        await expect(title).toHaveCSS('font-size', '30px');
        expect((await title.boundingBox())?.height).toBeCloseTo(39, 0);
    });
}

for (const { who, account, language } of [
    { who: 'the tablet', account: 'test-tablet', language: 'ar' },
    { who: 'the tablet', account: 'test-tablet', language: 'en' },
    { who: 'the staff', account: 'test-staff', language: 'en' },
]) {
    test(`the check banner icon sits beside the first of two lines at phone width for ${who} in ${language} (DS-22)`, async ({
        page,
    }) => {
        // The language changes on this page only: other tests use the same
        // staff account, so nothing is saved.
        await page.route('**/preferences/locale', (route) => route.abort());
        await page.setViewportSize({ width: 1024, height: 1180 });
        await logIn(page, account);
        await expect(page).not.toHaveURL(/\/login$/);
        await page.goto('/entries/create');

        if (language === 'en') {
            if (account === 'test-staff') {
                await page.locator('[data-test="sidebar-menu-button"]').click();
            }

            await page.locator('[data-test="language-en"]').click();
            await page.keyboard.press('Escape');
        }

        await expect(page.locator('html')).toHaveAttribute('lang', language);
        await page.setViewportSize({ width: 390, height: 844 });

        const { lines, iconBelowText } = await page
            .locator('[data-test="check-banner"]')
            .evaluate((banner) => {
                const title = banner.querySelector(
                    '[data-slot="alert-title"]',
                )!;
                const text = document.createRange();
                text.selectNodeContents(title);

                return {
                    lines: new Set(
                        Array.from(text.getClientRects(), (line) =>
                            Math.round(line.top),
                        ),
                    ).size,
                    iconBelowText:
                        banner.querySelector('svg')!.getBoundingClientRect()
                            .top - title.getBoundingClientRect().top,
                };
            });

        expect(lines).toBe(2);
        expect(iconBelowText).toBeCloseTo(2, 0);
    });
}

for (const { who, account, size, line } of [
    {
        who: 'the tablet',
        account: 'test-tablet',
        size: '18px',
        line: 'Please make sure the data',
    },
    {
        who: 'the staff',
        account: 'test-staff',
        size: '14px',
        line: 'Please make sure the data you entered',
    },
]) {
    test(`the check banner has the drawn text size and breaks its English line where the design does for ${who} (DS-22, DS-46)`, async ({
        page,
    }) => {
        // The language changes on this page only: nothing is saved.
        await page.route('**/preferences/locale', (route) => route.abort());
        await page.setViewportSize({ width: 1024, height: 1180 });
        await logIn(page, account);
        await expect(page).not.toHaveURL(/\/login$/);
        await page.goto('/entries/create');

        const title = page.locator(
            '[data-test="check-banner"] [data-slot="alert-title"]',
        );
        await expect(title).toHaveCSS('font-size', size);

        if (account === 'test-staff') {
            await page.locator('[data-test="sidebar-menu-button"]').click();
        }

        await page.locator('[data-test="language-en"]').click();
        await page.keyboard.press('Escape');
        await page.setViewportSize({ width: 390, height: 844 });
        await expect(title).toHaveText(
            'Please make sure the data you entered is correct.',
        );
        await expect(title).toHaveCSS('font-size', size);
        await expect(title).toHaveCSS('letter-spacing', 'normal');

        const firstLine = await title.evaluate((element) => {
            const text = element.firstChild as Text;
            const letter = document.createRange();
            const topOf = (index: number) => {
                letter.setStart(text, index);
                letter.setEnd(text, index + 1);

                return letter.getBoundingClientRect().top;
            };
            const end = Array.from(text.data).findIndex(
                (_, index) => topOf(index) > topOf(0) + 5,
            );

            return text.data.slice(0, end).trim();
        });

        expect(firstLine).toBe(line);
    });
}

test('with no prefix chosen the list has the text colour and only the number has the red border (DS-30, D2-49)', async ({
    page,
}) => {
    // No default prefix on this page only: the studio's own stays as it is.
    // The page's data is changed after it is parsed, before the app reads it.
    await page.addInitScript(() => {
        document.addEventListener('readystatechange', () => {
            const data = document.querySelector('script[data-page]');

            if (document.readyState === 'interactive' && data?.textContent) {
                data.textContent = data.textContent.replaceAll(
                    '"isDefault":true',
                    '"isDefault":false',
                );
            }
        });
    });
    await logIn(page, 'test-staff');
    await expect(page).not.toHaveURL(/\/login$/);
    await page.goto('/entries/create');

    const prefix = page.locator('[data-test="photo-number-prefix"]');
    const number = page.locator('[data-test="photo-number-number"]');
    const borderOf = (field: typeof prefix) =>
        field.evaluate(async (element) => {
            // The colour fades in.
            await Promise.all(
                element.getAnimations().map((animation) => animation.finished),
            );

            return getComputedStyle(element).borderTopColor;
        });
    await expect(prefix).toHaveText('البادئة');
    // The empty prefix has the text colour, a field's placeholder doesn't.
    const text = await page
        .locator('body')
        .evaluate((body) => getComputedStyle(body).color);
    await expect(prefix).toHaveCSS('color', text);
    expect(
        await number.evaluate(
            (element) => getComputedStyle(element, '::placeholder').color,
        ),
    ).not.toBe(text);
    const normal = await borderOf(prefix);
    expect(await borderOf(number)).toBe(normal);

    await number.fill('0482');
    await number.blur();
    await expect(
        page.getByText('اختار البادئة', { exact: true }),
    ).toBeVisible();
    await expect(prefix).toHaveAttribute('aria-invalid', 'true');

    expect(await borderOf(number)).not.toBe(normal);
    expect(await borderOf(prefix)).toBe(normal);
});

/** Where the caption choice draws its two options (D1-9, DS-45). */
async function captionChoice(page: Page) {
    return page.locator('[data-test="photo-count"]').evaluate((card) => {
        const box = (element: Element | Range) => {
            const { top, bottom, left, right } =
                element.getBoundingClientRect();

            return { top, bottom, left, right };
        };
        const track = card.querySelector('[data-test="caption-mode"]')!;
        const options = ['same', 'different'].map((mode) => {
            const option = card.querySelector(
                `[data-test="caption-mode-${mode}"]`,
            )!;
            const text = document.createRange();
            text.selectNodeContents(option);

            return {
                ...box(option),
                text: box(text),
                lines: new Set(
                    Array.from(text.getClientRects(), (line) =>
                        Math.round(line.top),
                    ),
                ).size,
            };
        });

        return {
            card: box(card),
            track: box(track),
            options,
            pageScrollsBy:
                document.documentElement.scrollWidth - window.innerWidth,
        };
    });
}

for (const { who, account, language, height } of [
    { who: 'the tablet', account: 'test-tablet', language: 'ar', height: 44 },
    { who: 'the tablet', account: 'test-tablet', language: 'en', height: 44 },
    { who: 'the staff', account: 'test-staff', language: 'ar', height: 32 },
    { who: 'the staff', account: 'test-staff', language: 'en', height: 32 },
]) {
    test(`the caption options sit one under the other at phone width for ${who} in ${language} (DS-45)`, async ({
        page,
    }) => {
        // The language changes on this page only: other tests use the same
        // staff account, so nothing is saved.
        await page.route('**/preferences/locale', (route) => route.abort());
        await page.setViewportSize({ width: 1024, height: 1180 });
        await logIn(page, account);
        await expect(page).not.toHaveURL(/\/login$/);
        await page.goto('/entries/create');

        if (language === 'en') {
            if (account === 'test-staff') {
                await page.locator('[data-test="sidebar-menu-button"]').click();
            }

            await page.locator('[data-test="language-en"]').click();
            await page.keyboard.press('Escape');
        }

        await expect(page.locator('html')).toHaveAttribute('lang', language);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator('[data-test="photo-count-more"]').click();

        const { card, track, options, pageScrollsBy } =
            await captionChoice(page);
        const [same, different] = options;

        // Right under each other, as the T-010 board draws them.
        expect(different.top).toBeCloseTo(same.bottom, 0);
        expect(track.bottom - track.top).toBeCloseTo(height * 2 + 8, 0);
        expect(pageScrollsBy).toBeLessThanOrEqual(0);
        expect(track.left).toBeGreaterThanOrEqual(card.left);
        expect(track.right).toBeLessThanOrEqual(card.right);

        for (const option of options) {
            expect(option.lines).toBe(1);
            expect(option.bottom - option.top).toBeCloseTo(height, 0);
            // The full width of the track, less its 4 px on each side.
            expect(option.left - track.left).toBeCloseTo(4, 0);
            expect(track.right - option.right).toBeCloseTo(4, 0);
            expect(option.top).toBeGreaterThanOrEqual(track.top);
            expect(option.bottom).toBeLessThanOrEqual(track.bottom);
            expect(option.text.left).toBeGreaterThanOrEqual(option.left);
            expect(option.text.right).toBeLessThanOrEqual(option.right);
        }

        // Both can still be picked, and the picked one is marked.
        for (const [picked, other] of [
            ['different', 'same'],
            ['same', 'different'],
        ]) {
            await page.locator(`[data-test="caption-mode-${picked}"]`).click();
            await expect(
                page.locator(`[data-test="caption-mode-${picked}"]`),
            ).toHaveAttribute('data-state', 'on');
            await expect(
                page.locator(`[data-test="caption-mode-${other}"]`),
            ).toHaveAttribute('data-state', 'off');
        }
    });
}

for (const { who, account, height } of [
    { who: 'the tablet', account: 'test-tablet', height: 52 },
    { who: 'the staff', account: 'test-staff', height: 40 },
]) {
    test(`the caption options stay side by side on a wide screen for ${who} (DS-45)`, async ({
        page,
    }) => {
        await page.setViewportSize({ width: 1024, height: 1180 });
        await logIn(page, account);
        await expect(page).not.toHaveURL(/\/login$/);
        await page.goto('/entries/create');
        await page.locator('[data-test="photo-count-more"]').click();

        const { track, options } = await captionChoice(page);
        const [same, different] = options;

        expect(different.top).toBeCloseTo(same.top, 0);
        // Arabic: the first option is on the right.
        expect(different.right).toBeLessThanOrEqual(same.left);
        expect(track.bottom - track.top).toBeCloseTo(height, 0);
    });
}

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

// After a successful save the review dialog closes at once, with no fade
// (T-038, DS-23): the form is already empty, and the tablet already back in
// Arabic, so a fading dialog would show both.
for (const { who, account, language } of [
    { who: 'the tablet, in Arabic', account: 'test-tablet', language: 'ar' },
    { who: 'the tablet, in English', account: 'test-tablet', language: 'en' },
    { who: 'the staff PC', account: 'test-staff', language: 'ar' },
]) {
    test(`the review dialog closes at once after a save, and the next customer can start: ${who}`, async ({
        page,
    }) => {
        await page.setViewportSize({ width: 1024, height: 1180 });
        await logIn(page, account);
        await expect(page).not.toHaveURL(/\/login$/);
        await page.goto('/entries/create');

        if (language === 'en') {
            await page.locator('[data-test="language-en"]').click();
            await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
        }

        const name = testName();
        await field(page, 'name').fill(name);
        await field(page, 'mobile').fill('01012344821');
        await page.locator('[data-test="save"]').click();

        const dialog = page.locator('[data-test="confirm-dialog"]');
        await expect(dialog).toContainText(name);
        await watchDialog(page);
        await dialog.locator('[data-test="confirm-save"]').click();
        await expect(page.locator('[data-test="saved-message"]')).toBeVisible();

        // The next customer, straight away.
        const next = testName();
        await field(page, 'name').click();
        await page.keyboard.type(next);
        await expect(field(page, 'name')).toHaveValue(next);
        await expect(field(page, 'mobile')).toHaveValue('');

        // One look only until it was gone: open, with the customer's data.
        const looks = await dialogLooks(page);
        expect(looks).toHaveLength(2);
        expect(looks[0]).toMatch(/^dialog open: /);
        expect(looks[0]).toContain(name);
        expect(looks[1]).toBe('shade open');

        await page.locator('[data-test="save"]').click();
        await expect(dialog.locator('[data-test="confirm-name"]')).toHaveText(
            next,
        );
        await expect(
            dialog.locator('[data-test="confirm-mobile"]'),
        ).toHaveCount(0);

        // Back to edit keeps the data, and the fade (DS-23).
        await dialog.locator('[data-test="confirm-back"]').click();
        await expect(dialog).toHaveCount(0);
        await expect(field(page, 'name')).toHaveValue(next);
        expect(await dialogLooks(page)).toContain('shade closed');
    });
}

/** The size and strength of a field's ring, whatever the colour's format. */
const ring = (page: Page, selector: string) =>
    page
        .locator(selector)
        .first()
        .evaluate((element) => {
            const drawn = getComputedStyle(element)
                .boxShadow.split(/,(?![^(]*\))/u)
                .find((shadow) => shadow.trim().endsWith('0px 0px 0px 3px'));

            return drawn === undefined
                ? null
                : Number(/[/,]\s*([\d.]+)\)/u.exec(drawn)?.[1]);
        });

test('a field with an error has a light red ring on the tablet, a right one has none (DS-47)', async ({
    page,
}) => {
    await logIn(page, 'test-tablet');
    await expect(page).toHaveURL(/\/entries\/create$/);

    await field(page, 'name').fill('Youssef');
    await field(page, 'name').blur();

    await expect(field(page, 'name')).toHaveAttribute('aria-invalid', 'true');
    await expect
        .poll(() => ring(page, '[data-test="field-name"]'))
        .toBeCloseTo(0.12, 2);
    expect(await ring(page, '[data-test="field-extra_1"]')).toBeNull();
});

test('a wrong photo number has the ring on the number only, and the prefix arrow is not faded (DS-30, DS-47)', async ({
    page,
}) => {
    await logIn(page, 'test-staff');
    await expect(page).not.toHaveURL(/\/login$/);
    await page.goto('/entries/create');

    const number = page.locator('[data-test="photo-number-number"]').first();
    await number.fill('٠٤٨٢');
    await page.locator('[data-test="save"]').click();
    await expect(number).toHaveAttribute('aria-invalid', 'true');
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());

    await expect
        .poll(() => ring(page, '[data-test="photo-number-number"]'))
        .toBeCloseTo(0.12, 2);
    expect(await ring(page, '[data-test="photo-number-prefix"]')).toBeNull();
    // The list is filled and on top, so the ring isn't drawn inside it.
    const prefix = page.locator('[data-test="photo-number-prefix"]').first();
    await expect(prefix).toHaveCSS('position', 'relative');
    await expect(prefix).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(
        page.locator('[data-test="photo-number-prefix"] svg').first(),
    ).toHaveCSS('opacity', '1');
});

test('the number of each photo sits in a square with 8 px corners (DS-47)', async ({
    page,
}) => {
    await logIn(page, 'test-tablet');
    await expect(page).toHaveURL(/\/entries\/create$/);
    await page.locator('[data-test="photo-count-more"]').click();
    await page.locator('[data-test="caption-mode-different"]').click();

    await expect(
        page
            .locator('[data-test="caption"]')
            .first()
            .getByText('1', { exact: true }),
    ).toHaveCSS('border-radius', '8px');
});
