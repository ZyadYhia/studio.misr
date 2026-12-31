import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The landing page and the sidebar per role (T-021; PRD 03 D3-41, D3-8;
 * PRD 01 D1-23; design-system.md DS-18, DS-25). Uses the local / CI test
 * accounts from DatabaseSeeder: `test-staff` and `test-tablet` (PIN 1234),
 * `test` (studio owner) and `test-admin` (super admin), password `password`.
 */

// One test switches the super admin's saved language; run one at a time.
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

/**
 * The sidebar sits against the given edge of the window and the content
 * fills the rest of the width, with no empty strip (DS-18, T-032).
 */
async function expectSidebarOn(
    page: Page,
    edge: 'left' | 'right',
): Promise<void> {
    const panel = page.locator(
        '[data-slot="sidebar"] [data-sidebar="sidebar"]',
    );
    const content = page.locator('[data-slot="sidebar-inset"]');

    await expect(panel).toBeVisible();

    const width = page.viewportSize()?.width ?? 0;
    const side = await panel.boundingBox();
    const main = await content.boundingBox();

    expect(side).not.toBeNull();
    expect(main).not.toBeNull();

    if (side === null || main === null) {
        return;
    }

    // Within 1 px: the sidebar's border sits between it and the content.
    const near = (a: number, b: number) =>
        expect(Math.abs(Math.round(a) - Math.round(b))).toBeLessThanOrEqual(1);

    if (edge === 'right') {
        near(side.x + side.width, width);
        near(main.x, 0);
        near(main.x + main.width, side.x);
    } else {
        near(side.x, 0);
        near(main.x, side.x + side.width);
        near(main.x + main.width, width);
    }
}

const menuItems = (page: Page) =>
    page.locator('[data-sidebar="sidebar"] [data-test^="nav-"] a');

// Matched by screen, not label: other spec files switch the shared accounts'
// language while these run. The labels are checked in Vitest and below.
const screenLinks = (page: Page) =>
    page.locator('[data-sidebar="sidebar"] a[data-test^="nav-"]');

const staffScreens = [
    'nav-entries.create',
    'nav-entries.waiting',
    'nav-entries.ready',
    'nav-search.index',
];
const ownerScreens = [
    ...staffScreens,
    'nav-reports.printing',
    'nav-activity.index',
    'nav-photo-number-prefixes.index',
    'nav-accounts.index',
];

const roles = [
    {
        role: 'staff',
        username: 'test-staff',
        secret: '1234',
        landing: /\/entries\/waiting$/,
        shows: 'waiting-total',
        screens: staffScreens,
    },
    {
        role: 'studio owner',
        username: 'test',
        secret: 'password',
        landing: /\/reports\/printing$/,
        shows: 'report-total',
        screens: ownerScreens,
    },
    {
        role: 'super admin',
        username: 'test-admin',
        secret: 'password',
        landing: /\/reports\/printing$/,
        shows: 'report-total',
        screens: [...ownerScreens, 'nav-roles.index'],
    },
];

for (const { role, username, secret, landing, shows, screens } of roles) {
    test(`${role} lands on their page and sees only their items`, async ({
        page,
    }) => {
        await logIn(page, username, secret);

        await expect(page).toHaveURL(landing);
        await expect(page.locator(`[data-test="${shows}"]`)).toBeVisible();

        const links = screenLinks(page);

        await expect(links).toHaveCount(screens.length);
        expect(
            await links.evaluateAll((elements) =>
                elements.map((element) => element.getAttribute('data-test')),
            ),
        ).toEqual(screens);
    });
}

test('"عميل" lands on the customer form with no navigation', async ({
    page,
}) => {
    await logIn(page, 'test-tablet', '1234');

    await expect(page).toHaveURL(/\/entries\/create$/);
    await expect(page.locator('[data-test="tablet-layout"]')).toBeVisible();
    await expect(page.locator('[data-sidebar="sidebar"]')).toHaveCount(0);
    await expect(page.locator('[data-test="sidebar-menu-button"]')).toHaveCount(
        0,
    );

    await page.goto('/reports/printing');
    await expect(page).toHaveURL(/\/entries\/create$/);
});

test('the sidebar sits on the start side and collapses to icons', async ({
    page,
}) => {
    await logIn(page, 'test-staff', '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);

    const sidebar = page.locator('[data-slot="sidebar"][data-side]');

    // Arabic: right to left, so the start side is the right, and the content
    // fills the rest of the width (DS-18).
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expectSidebarOn(page, 'right');

    await page.locator('[data-sidebar="trigger"]').click();
    await expect(sidebar).toHaveAttribute('data-collapsible', 'icon');
    await expect(menuItems(page).first().locator('svg')).toBeVisible();
    await expect(menuItems(page).first().locator('span')).toBeHidden();

    // Put it back for the other tests (the state is kept in a cookie).
    await page.locator('[data-sidebar="trigger"]').click();
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
});

test('a page the user may not open shows the 403 page with a way back', async ({
    page,
}) => {
    await logIn(page, 'test-staff', '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);

    await page.goto('/reports/printing');

    await expect(
        page.getByRole('heading', { name: 'غير مسموح' }),
    ).toBeVisible();
    await expect(
        page.getByText('ليس لديك صلاحية لفتح هذه الصفحة'),
    ).toBeVisible();

    await page.locator('[data-test="forbidden-home"]').click();
    await expect(page).toHaveURL(/\/entries\/waiting$/);
});

test('in English the sidebar and its logo sit on the left', async ({
    page,
}) => {
    await logIn(page, 'test-admin', 'password');
    await expect(page).toHaveURL(/\/reports\/printing$/);

    const chooseLanguage = async (language: 'ar' | 'en') => {
        const saved = page.waitForResponse(
            (response) =>
                response.url().includes('/preferences/locale') &&
                response.request().method() === 'PATCH',
        );

        const option = page.locator(`[data-test="language-${language}"]`);

        await page.locator('[data-test="sidebar-menu-button"]').click();
        await expect(option).toBeVisible();
        await option.click();
        await saved;
        await page.keyboard.press('Escape');
        await expect(option).toBeHidden();
    };

    await chooseLanguage('en');

    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expectSidebarOn(page, 'left');
    await expect(menuItems(page).first()).toHaveText('Customer entry');

    // The logo stays on the start side, now the left, before the name
    // (T-022, DS-2).
    const header = page.locator(
        '[data-slot="sidebar"] [data-sidebar="header"]',
    );
    const logoBox = await header
        .locator('[data-test="studio-logo"]')
        .boundingBox();
    const nameBox = await header.getByText('Misr Studio').boundingBox();

    await expect(
        header.getByRole('img', { name: 'Misr Studio' }),
    ).toBeVisible();
    expect(logoBox!.x + logoBox!.width).toBeLessThanOrEqual(nameBox!.x);

    // Put the saved language back to Arabic.
    await chooseLanguage('ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('at phone width the menu opens as a sheet from the start side', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await logIn(page, 'test-staff', '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    // The live indicator is hidden at phone width (DS-27).
    await expect(page.locator('[data-test="live-indicator"]')).toBeHidden();

    await page.locator('[data-sidebar="trigger"]').click();

    const sheet = page.getByRole('dialog', { name: 'القائمة' });

    await expect(sheet).toBeVisible();
    await expect(sheet.getByText('Misr Studio')).toBeVisible();
    // Let the slide-in finish, then check it sits on the right edge.
    await page.waitForTimeout(600);

    const box = await sheet.boundingBox();

    expect(box).not.toBeNull();
    expect(Math.round((box?.x ?? 0) + (box?.width ?? 0))).toBe(390);

    await page.locator('[data-test="sidebar-close"]').click();
    await expect(sheet).toBeHidden();
});

test('the header shows the live indicator once Reverb is up, and the page title', async ({
    page,
}) => {
    await logIn(page, 'test-staff', '1234');
    await expect(page).toHaveURL(/\/entries\/waiting$/);

    const indicator = page.locator('[data-test="live-indicator"]');

    await expect(indicator).toHaveAttribute('data-connected', 'true', {
        timeout: 15_000,
    });
    await expect(indicator).toHaveText('متصل — التحديث مباشر');
    await expect(page.locator('[data-test="app-header"]')).toContainText(
        'في انتظار رقم الصورة',
    );
    await expect(page).toHaveTitle('في انتظار رقم الصورة - Misr Studio');
    await expect(page.locator('body')).not.toContainText('Laravel');
});

test('the account button, the page name and the studio name look as drawn (DS-29)', async ({
    page,
}) => {
    await logIn(page, 'test-staff', '1234');
    await expect(page).not.toHaveURL(/\/login$/);

    const account = page.locator('[data-test="sidebar-menu-button"]');
    const avatar = account.locator('[data-test="user-avatar"]');

    // The letter's own fill and the box that clips it.
    for (const square of [avatar, account.locator('[data-slot="avatar"]')]) {
        await expect(square).toHaveCSS('border-radius', '8px');
    }

    await expect(avatar).toHaveCSS('font-weight', '700');
    await expect(account.getByText('Test Staff')).toHaveCSS(
        'font-weight',
        '700',
    );

    // The arrows have the muted colour of the role under the name.
    const muted = await account
        .locator('[data-test="user-role"]')
        .evaluate((role) => getComputedStyle(role).color);
    await expect(account.locator('svg')).toHaveCSS('color', muted);

    await expect(page.locator('[data-slot="breadcrumb-page"]')).toHaveCSS(
        'font-weight',
        '500',
    );
    await expect(
        page
            .locator('[data-slot="sidebar"]')
            .getByText('Misr Studio', { exact: true }),
    ).toHaveCSS('font-weight', '700');
});

test('the button that hides the menu has the drawn icon, with the menu open and collapsed (DS-29)', async ({
    page,
}) => {
    await logIn(page, 'test-staff', '1234');
    await expect(page).not.toHaveURL(/\/login$/);

    const button = page.locator('[data-slot="sidebar-trigger"]');
    const icon = button.locator('svg');
    const sidebar = page.locator('[data-slot="sidebar"][data-state]');

    for (const state of ['expanded', 'collapsed']) {
        await expect(sidebar).toHaveAttribute('data-state', state);
        // A plain panel: its box and one line, no arrow.
        await expect(icon).toHaveClass(/lucide-panel-right(\s|$)/);
        await expect(icon.locator('path')).toHaveCount(1);
        // Mirrored in Arabic, so the line is away from the menu.
        await expect(icon).toHaveCSS('scale', '-1 1');
        await button.click();
    }
});
