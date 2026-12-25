import type { Locator, Page, TestInfo } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The studio's logo and favicon (T-022; design-system.md DS-2, DS-19, DS-20,
 * DS-28, DS-29). Uses the local / CI test accounts from DatabaseSeeder:
 * `test-staff` and `test-tablet` (PIN 1234).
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

async function logIn(
    page: Page,
    username: string,
    secret: string,
): Promise<void> {
    await page.goto('/login');
    // Let React take over the form first, or the click submits it natively.
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
}

/** The logo is shown, its file has loaded, and its box has the given size. */
async function expectLogo(
    logo: Locator,
    width: number,
    height: number,
): Promise<void> {
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('alt', 'Misr Studio');
    // The file has loaded (not a broken image).
    await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);

    const box = await logo.boundingBox();

    expect(box?.width).toBeCloseTo(width, 0);
    expect(box?.height).toBeCloseTo(height, 0);
}

/**
 * In dark mode only, a white badge behind the logo (DS-19). The test accounts
 * follow the device's light/dark setting (DS-7). Ends in dark, for a
 * screenshot.
 */
async function expectBadgeInDarkOnly(page: Page, logo: Locator): Promise<void> {
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(logo).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(logo).toHaveCSS('background-color', 'rgb(255, 255, 255)');
}

async function attachScreenshot(
    page: Page,
    testInfo: TestInfo,
    name: string,
): Promise<void> {
    await testInfo.attach(name, {
        body: await page.screenshot(),
        contentType: 'image/png',
    });
}

const logoIn = (page: Page, scope: string): Locator =>
    page.locator(`${scope} [data-test="studio-logo"]`);

for (const colorScheme of ['light', 'dark'] as const) {
    test(`the login card shows the logo above the title (${colorScheme})`, async ({
        page,
    }, testInfo) => {
        await page.emulateMedia({ colorScheme });
        await page.goto('/login');

        const logo = logoIn(page, '[data-test="auth-card"]');

        await expectLogo(logo, 88, 112);

        // Above the title, centred in the card (DS-28).
        const title = page.getByRole('heading', { name: 'تسجيل الدخول' });
        const logoBox = await logo.boundingBox();
        const titleBox = await title.boundingBox();
        const cardBox = await page
            .locator('[data-test="auth-card"]')
            .boundingBox();

        expect(logoBox!.y + logoBox!.height).toBeLessThanOrEqual(titleBox!.y);
        expect(logoBox!.x + logoBox!.width / 2).toBeCloseTo(
            cardBox!.x + cardBox!.width / 2,
            0,
        );

        // In dark mode only, a white badge behind the logo (DS-19).
        await expect(logo).toHaveCSS(
            'background-color',
            colorScheme === 'dark' ? 'rgb(255, 255, 255)' : 'rgba(0, 0, 0, 0)',
        );

        await attachScreenshot(page, testInfo, `login-${colorScheme}`);
    });
}

test('the sidebar header shows the logo, alone when collapsed to icons', async ({
    page,
}, testInfo) => {
    await logIn(page, 'test-staff', '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);

    const header = '[data-slot="sidebar"] [data-sidebar="header"]';
    const logo = logoIn(page, header);

    await expectLogo(logo, 36, 46);
    await expect(page.locator(header)).toContainText('Misr Studio');
    await attachScreenshot(page, testInfo, 'sidebar-open');

    await page.locator('[data-sidebar="trigger"]').click();
    await expect(
        page.locator('[data-slot="sidebar"][data-side]'),
    ).toHaveAttribute('data-collapsible', 'icon');
    await expectLogo(logo, 36, 46);
    await expect(page.locator(header).getByText('Misr Studio')).toBeHidden();

    // Inside the 56 px collapsed sidebar, 12 px from its start (right) edge.
    const sidebarBox = await page
        .locator('[data-slot="sidebar"][data-side] [data-sidebar="sidebar"]')
        .boundingBox();
    const logoBox = await logo.boundingBox();

    expect(
        sidebarBox!.x + sidebarBox!.width - (logoBox!.x + logoBox!.width),
    ).toBeCloseTo(12, 0);
    await attachScreenshot(page, testInfo, 'sidebar-collapsed');

    await expectBadgeInDarkOnly(page, logo);
    await expectLogo(logo, 36, 46);
    await attachScreenshot(page, testInfo, 'sidebar-collapsed-dark');
});

test('the phone menu sheet shows the logo in its header', async ({
    page,
}, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await logIn(page, 'test-staff', '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);

    await page.locator('[data-sidebar="trigger"]').click();

    const sheet = '[data-mobile="true"]';

    const logo = logoIn(page, sheet);

    await expectLogo(logo, 36, 46);
    await expect(page.locator(sheet)).toContainText('Misr Studio');
    await attachScreenshot(page, testInfo, 'phone-sheet');

    await expectBadgeInDarkOnly(page, logo);
    await expectLogo(logo, 36, 46);
    await attachScreenshot(page, testInfo, 'phone-sheet-dark');
});

test('the tablet header shows the logo before the name, in Arabic and English', async ({
    page,
}, testInfo) => {
    await logIn(page, 'test-tablet', '1234');
    await expect(page).toHaveURL(/\/entries\/create$/);

    const header = page.locator('[data-test="tablet-header"]');
    const logo = logoIn(page, '[data-test="tablet-header"]');

    await expectLogo(logo, 48, 62);
    await expect(header).toContainText('Misr Studio');
    await attachScreenshot(page, testInfo, 'tablet-ar');

    // English is for now only on the tablet (never saved, D1-24).
    await page.getByRole('radio', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expectLogo(logo, 48, 62);

    // Start side: left of the name in English.
    const logoBox = await logo.boundingBox();
    const nameBox = await header.getByText('Misr Studio').boundingBox();

    expect(logoBox!.x).toBeLessThan(nameBox!.x);
    await attachScreenshot(page, testInfo, 'tablet-en');

    await expectBadgeInDarkOnly(page, logo);
    await expectLogo(logo, 48, 62);
    await attachScreenshot(page, testInfo, 'tablet-en-dark');
});

test('the favicon is the logo, served by the app itself', async ({
    page,
    request,
}) => {
    await page.goto('/login');

    const hrefs = await page
        .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
        .evaluateAll((links) =>
            links.map((link) => link.getAttribute('href') ?? ''),
        );

    expect(hrefs.sort()).toEqual([
        '/apple-touch-icon.png',
        '/favicon.ico',
        '/favicon.png',
    ]);

    for (const href of hrefs) {
        const response = await request.get(href);

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toMatch(/^image\//u);
    }

    expect((await request.get('/favicon.svg')).status()).toBe(404);
});
