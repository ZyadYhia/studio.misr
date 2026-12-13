import { expect, test } from '@playwright/test';

test('the login page opens', async ({ page }) => {
    await page.goto('/login');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('input[type="password"]')).toBeVisible();
});

test('the browser can use the clipboard', async ({ page }) => {
    await page.goto('/login');

    const copied = await page.evaluate(async () => {
        await navigator.clipboard.writeText('IMG_0045');

        return navigator.clipboard.readText();
    });

    expect(copied).toBe('IMG_0045');
});
