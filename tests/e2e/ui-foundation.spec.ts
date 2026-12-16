import type { Cookie, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * UI foundation (T-005): direction per language, per-user light/dark, bundled
 * fonts, and the four light/dark × ar/en combinations. These tests change the
 * seeded local account's saved language and theme, so they run one at a time
 * and put both back at the end.
 */
test.describe.configure({ mode: 'serial' });

async function logIn(page: Page): Promise<void> {
    await page.goto('/login');
    // Let React take over the form first, or the click submits it natively.
    await page.waitForLoadState('networkidle');
    // Type the username instead of picking a name (T-006).
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill('test');
    await page.locator('#password').fill('password');
    await page.locator('[data-test="login-button"]').click();
    await expect(page).toHaveURL(/\/reports\/printing$/);
}

async function choose(page: Page, control: string): Promise<void> {
    const option = page.locator(`[data-test="${control}"]`);

    await page.locator('[data-test="sidebar-menu-button"]').click();
    await expect(option).toBeVisible();

    if ((await option.getAttribute('data-state')) !== 'on') {
        const saved = page.waitForResponse(
            (response) =>
                response.url().includes('/preferences/') &&
                response.request().method() === 'PATCH',
        );

        await option.click();
        await saved;
    }

    await page.keyboard.press('Escape');
    await expect(option).toBeHidden();
}

const html = (page: Page) => page.locator('html');

// Herd (local development only) injects an "Edit this page with Herd" widget
// that covers the sidebar's user menu; hide it. Nothing of the app is hidden,
// and CI has no Herd (decided with the user, 2026-12-15).
async function hideHerdWidget(page: Page): Promise<void> {
    await page.addInitScript(() => {
        new MutationObserver(() => {
            document.getElementById('herd-ai-host')?.remove();
        }).observe(document, { childList: true, subtree: true });
    });
}

// One login per run; every test reuses its session.
let session: Cookie[] = [];

test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();

    await hideHerdWidget(page);
    await logIn(page);
    session = await page.context().cookies();
    await page.close();
});

test.beforeEach(async ({ page }) => {
    await hideHerdWidget(page);
    await page.context().addCookies(session);
    await page.goto('/reports/printing');
});

test.afterAll(async ({ browser }) => {
    const page = await browser.newPage();

    await hideHerdWidget(page);
    await page.context().addCookies(session);
    await page.goto('/reports/printing');
    await choose(page, 'language-ar');
    await choose(page, 'theme-device');
    await page.close();
});

test('switching the language flips the direction and is saved', async ({
    page,
}) => {
    await choose(page, 'language-ar');
    await expect(html(page)).toHaveAttribute('dir', 'rtl');

    await choose(page, 'language-en');
    await expect(html(page)).toHaveAttribute('lang', 'en');
    await expect(html(page)).toHaveAttribute('dir', 'ltr');

    await page.reload();
    await expect(html(page)).toHaveAttribute('lang', 'en');
    await expect(html(page)).toHaveAttribute('dir', 'ltr');

    await choose(page, 'language-ar');
    await page.reload();
    await expect(html(page)).toHaveAttribute('lang', 'ar');
    await expect(html(page)).toHaveAttribute('dir', 'rtl');
});

test('the theme is saved and Device follows the device setting', async ({
    page,
}) => {
    await page.emulateMedia({ colorScheme: 'light' });

    await choose(page, 'theme-dark');
    await expect(html(page)).toHaveClass(/\bdark\b/);
    await page.reload();
    await expect(html(page)).toHaveClass(/\bdark\b/);

    await choose(page, 'theme-light');
    await page.reload();
    await expect(html(page)).not.toHaveClass(/\bdark\b/);

    await choose(page, 'theme-device');
    await page.reload();
    await expect(html(page)).not.toHaveClass(/\bdark\b/);

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html(page)).toHaveClass(/\bdark\b/);
    await page.reload();
    await expect(html(page)).toHaveClass(/\bdark\b/);
});

test('the fonts load from the app itself with no internet', async ({
    page,
    baseURL,
}) => {
    // Only the app's own hosts answer: the site itself and, during
    // `npm run dev`, the local Vite server. Everything else is cut off.
    const local = new Set([
        new URL(baseURL ?? '').hostname,
        'localhost',
        '127.0.0.1',
        '[::1]',
    ]);
    const outside: string[] = [];

    await page.route('**/*', async (route) => {
        const url = new URL(route.request().url());

        if (local.has(url.hostname) || url.protocol === 'data:') {
            await route.continue();

            return;
        }

        outside.push(url.href);
        await route.abort('internetdisconnected');
    });

    await page.reload();

    const loaded = await page.evaluate(async () => {
        await document.fonts.ready;
        const arabic = await document.fonts.load(
            '16px "Noto Sans Arabic"',
            'م',
        );
        const latin = await document.fonts.load('16px "Noto Sans"', 'A');

        return { arabic: arabic.length, latin: latin.length };
    });

    expect(loaded.arabic).toBeGreaterThan(0);
    expect(loaded.latin).toBeGreaterThan(0);
    expect(outside).toEqual([]);
});

const combinations = [
    {
        language: 'ar',
        dir: 'rtl',
        font: /^"?Noto Sans Arabic"?/,
        theme: 'light',
    },
    {
        language: 'ar',
        dir: 'rtl',
        font: /^"?Noto Sans Arabic"?/,
        theme: 'dark',
    },
    { language: 'en', dir: 'ltr', font: /^"?Noto Sans"?,/, theme: 'light' },
    { language: 'en', dir: 'ltr', font: /^"?Noto Sans"?,/, theme: 'dark' },
] as const;

for (const { language, dir, font, theme } of combinations) {
    test(`renders in ${theme} × ${language}`, async ({ page }, testInfo) => {
        await choose(page, `language-${language}`);
        await choose(page, `theme-${theme}`);
        await page.reload();

        await expect(html(page)).toHaveAttribute('lang', language);
        await expect(html(page)).toHaveAttribute('dir', dir);

        if (theme === 'dark') {
            await expect(html(page)).toHaveClass(/\bdark\b/);
        } else {
            await expect(html(page)).not.toHaveClass(/\bdark\b/);
        }

        const body = await page.evaluate(() => {
            const style = getComputedStyle(document.body);

            return {
                font: style.fontFamily,
                background: style.backgroundColor,
            };
        });

        expect(body.font).toMatch(font);
        // --background: white in light, slate-950 in dark (design-system.md §5).
        expect(body.background).toBe(
            theme === 'dark'
                ? 'oklch(0.129 0.042 264.695)'
                : 'rgb(255, 255, 255)',
        );

        // For a person to look at (TDR-014): no pixel baseline.
        await testInfo.attach(`${theme}-${language}.png`, {
            body: await page.screenshot({ fullPage: true }),
            contentType: 'image/png',
        });
    });
}
