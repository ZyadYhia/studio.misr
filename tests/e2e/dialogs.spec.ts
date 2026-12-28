import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * One place and shade for every dialog (T-039; design-system.md DS-41): in the
 * middle of the screen, over black at 50%, the same in light and dark. The
 * dialogs are opened, and saved only where a test needs it. The entries (their
 * names start with «تجربة آلية») and the role (`e2e-role-…`) made here are
 * removed by the global teardown; the prefix by its own test.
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
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
    await expect(page).not.toHaveURL(/\/login$/);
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

const dialog = (page: Page) =>
    page.locator(
        '[data-slot="dialog-content"], [data-slot="alert-dialog-content"]',
    );

/** How far the middle of the dialog is from the middle of the screen, in px. */
async function offCentre(page: Page): Promise<number> {
    const box = await dialog(page).boundingBox();
    const screen = page.viewportSize();

    if (!box || !screen) {
        return Number.POSITIVE_INFINITY;
    }

    return Math.max(
        Math.abs(box.x + box.width / 2 - screen.width / 2),
        Math.abs(box.y + box.height / 2 - screen.height / 2),
    );
}

/** The shade's colour as the browser paints it over white: [r, g, b]. */
function shadeOverWhite(page: Page): Promise<number[]> {
    return page
        .locator(
            '[data-slot="dialog-overlay"], [data-slot="alert-dialog-overlay"]',
        )
        .evaluate((shade) => {
            const context = document.createElement('canvas').getContext('2d')!;
            context.fillStyle = '#fff';
            context.fillRect(0, 0, 1, 1);
            context.fillStyle = getComputedStyle(shade).backgroundColor;
            context.fillRect(0, 0, 1, 1);

            return Array.from(
                context.getImageData(0, 0, 1, 1).data.slice(0, 3),
            );
        });
}

async function expectSharedLook(page: Page): Promise<void> {
    await expect(dialog(page)).toBeVisible();
    await expect.poll(() => offCentre(page)).toBeLessThanOrEqual(1);

    for (const channel of await shadeOverWhite(page)) {
        // White under black at 50%.
        expect(Math.abs(channel - 127.5)).toBeLessThanOrEqual(1);
    }
}

async function closeDialog(page: Page): Promise<void> {
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
}

for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`in ${colorScheme}`, () => {
        test.use({ colorScheme });

        for (const username of ['test-tablet', 'test-staff']) {
            test(`the review dialog of ${username}`, async ({ page }) => {
                await page.setViewportSize({ width: 1024, height: 1180 });
                await logIn(page, username, '1234');
                await page.goto('/entries/create');
                await page.locator('[data-test="field-name"]').fill(testName());
                await page.locator('[data-test="save"]').click();

                await expectSharedLook(page);
            });
        }

        test('the add photo number dialog', async ({ page }) => {
            const name = testName();

            await logIn(page, 'test-staff', '1234');
            await page.goto('/entries/create');
            await page.locator('[data-test="field-name"]').fill(name);
            await page.locator('[data-test="save"]').click();
            await page.locator('[data-test="confirm-save"]').click();
            await expect(
                page.locator('[data-test="saved-message"]'),
            ).toBeVisible();
            await page.goto('/entries/waiting');
            await page
                .locator('[data-test="waiting-row"]', { hasText: name })
                .locator('[data-test="waiting-add"]')
                .click();

            await expectSharedLook(page);
        });

        test('the account and role dialogs', async ({ page }) => {
            const role = `e2e-role-${colorScheme}-${Date.now()}`;

            await logIn(page, 'test-admin', 'password');

            await page.goto('/accounts');
            await page.locator('[data-test="create-account"]').click();
            await expectSharedLook(page);
            await closeDialog(page);

            const account = page.locator('[data-test="account-test-lock"]');
            for (const button of [
                'change-role',
                'reset-login',
                'disable-account',
            ]) {
                await account.locator(`[data-test="${button}"]`).click();
                await expectSharedLook(page);
                await closeDialog(page);
            }

            await page.goto('/roles');
            await page.locator('[data-test="create-role"]').click();
            await expectSharedLook(page);
            await page.locator('#role-name').fill(role);
            await page
                .locator('[data-test="role-name-form"] button[type="submit"]')
                .click();
            await expect(dialog(page)).toHaveCount(0);
            await expect(
                page
                    .locator('[data-test="role-permissions"]')
                    .getByRole('heading', { name: role }),
            ).toBeVisible();

            for (const button of ['rename-role', 'delete-role']) {
                await page.locator(`[data-test="${button}"]`).click();
                await expectSharedLook(page);
                await closeDialog(page);
            }
        });

        test('the prefix delete dialog', async ({ page }) => {
            // Its own prefix: the last one can't be deleted (PRD 02 D2-39),
            // and a fresh site has only one. Removed again, pass or fail.
            const value = `E2D${Date.now().toString(36)}${colorScheme}_`;
            const row = page
                .locator('[data-test="prefix-row"]')
                .filter({ has: page.getByText(value, { exact: true }) });
            const openDelete = () =>
                row.getByRole('button', { name: /حذف|Delete/ }).click();

            await logIn(page, 'test-admin', 'password');
            await page.goto('/settings/photo-number-prefixes');
            await page.locator('#prefix-new').fill(value);
            await page
                .locator('[data-test="add"] button[type="submit"]')
                .click();
            await expect(row).toBeVisible();

            try {
                await openDelete();
                await expectSharedLook(page);
            } finally {
                await page.reload();
                await openDelete();
                await page.locator('[data-test="confirm-delete"]').click();
                await expect(row).toHaveCount(0);
            }
        });
    });
}

test.describe('in English', () => {
    test('the review dialog', async ({ page }) => {
        await page.setViewportSize({ width: 1024, height: 1180 });
        await logIn(page, 'test-tablet', '1234');
        await page.goto('/entries/create');
        await page.locator('[data-test="language-en"]').click();
        await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
        await page.locator('[data-test="field-name"]').fill(testName());
        await page.locator('[data-test="save"]').click();

        await expectSharedLook(page);
    });

    test('the create account dialog', async ({ page }) => {
        // The language changes on this page only: other tests use the same
        // account, so nothing is saved.
        await page.route('**/preferences/locale', (route) => route.abort());
        await logIn(page, 'test-admin', 'password');
        await page.goto('/accounts');
        await page.locator('[data-test="sidebar-menu-button"]').click();
        await page.locator('[data-test="language-en"]').click();
        await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
        await page.keyboard.press('Escape');
        await expect(page.locator('[data-test="language-en"]')).toBeHidden();
        await page.locator('[data-test="create-account"]').click();

        await expectSharedLook(page);
    });
});

/** Longer than the screen: 16 px from its top and bottom, and it scrolls. */
async function expectScrollsInside(page: Page): Promise<void> {
    await expectSharedLook(page);

    // Once the opening animation has ended.
    await expect
        .poll(async () => {
            const box = (await dialog(page).boundingBox())!;
            const below = page.viewportSize()!.height - box.y - box.height;

            return [Math.round(box.y), Math.round(below)];
        })
        .toEqual([16, 16]);
    expect(
        await dialog(page).evaluate((el) => el.scrollHeight > el.clientHeight),
    ).toBe(true);
}

test.describe('longer than a phone screen', () => {
    test('the review dialog scrolls inside itself, and saves', async ({
        page,
    }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await logIn(page, 'test-staff', '1234');
        await page.goto('/entries/create');

        // A caption of its own for each of eight photos.
        for (let count = 1; count < 8; count++) {
            await page.locator('[data-test="photo-count-more"]').click();
        }
        await page.locator('[data-test="caption-mode-different"]').click();
        const names = page.locator('[data-test="field-name"]');
        await expect(names).toHaveCount(8);
        for (let photo = 0; photo < 8; photo++) {
            await names.nth(photo).fill(testName());
        }
        await page.locator('[data-test="save"]').click();

        await expectScrollsInside(page);
        await page.locator('[data-test="confirm-save"]').click();
        await expect(page.locator('[data-test="saved-message"]')).toBeVisible();
    });

    test('the create account dialog scrolls inside itself, and its button can be pressed', async ({
        page,
    }) => {
        // The height left above a phone's keyboard.
        await page.setViewportSize({ width: 390, height: 400 });
        await logIn(page, 'test-admin', 'password');
        await page.goto('/accounts');
        await page.locator('[data-test="create-account"]').click();

        await expectScrollsInside(page);
        // Every check of a press, without pressing: no account is made.
        await page
            .locator('[data-test="create-account-form"] button[type="submit"]')
            .click({ trial: true });
    });
});
