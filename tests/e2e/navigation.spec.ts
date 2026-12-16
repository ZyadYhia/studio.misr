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
        screens: staffScreens,
    },
    {
        role: 'studio owner',
        username: 'test',
        secret: 'password',
        landing: /\/reports\/printing$/,
        screens: ownerScreens,
    },
    {
        role: 'super admin',
        username: 'test-admin',
        secret: 'password',
        landing: /\/reports\/printing$/,
        screens: [...ownerScreens, 'nav-roles.index'],
    },
];

for (const { role, username, secret, landing, screens } of roles) {
    test(`${role} lands on their page and sees only their items`, async ({
        page,
    }) => {
        await logIn(page, username, secret);

        await expect(page).toHaveURL(landing);
        await expect(page.locator('[data-test="placeholder"]')).toBeVisible();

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

    // Arabic: right to left, so the start side is the right.
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(sidebar).toHaveAttribute('data-side', 'right');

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

test('in English the sidebar sits on the left', async ({ page }) => {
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
    await expect(
        page.locator('[data-slot="sidebar"][data-side]'),
    ).toHaveAttribute('data-side', 'left');
    await expect(menuItems(page).first()).toHaveText('Customer entry');

    // Put the saved language back to Arabic.
    await chooseLanguage('ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
