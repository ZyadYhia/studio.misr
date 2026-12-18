import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * Live-update foundation (T-007, TDR-018). Needs Reverb running next to the
 * app (`php artisan reverb:start`). Echo must connect to Reverb (wss:// on
 * Herd, ws:// on localhost in CI) and join a private channel only when the
 * server authorises it by permission. The two-browser "change here, update
 * there" test comes with the first change to broadcast (T-009). Uses the local
 * / CI test accounts from DatabaseSeeder: `test` (studio owner, password
 * `password`) and `test-staff` (staff, PIN 1234).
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

/** Logs in and waits for the role's landing page (T-021). */
async function logIn(
    page: Page,
    username: string,
    secret: string,
    landing: RegExp,
): Promise<void> {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-test="toggle-username-mode"]').click();
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(secret);
    await page.locator('[data-test="login-button"]').click();
    await expect(page).toHaveURL(landing);
}

/** Resolves with the URL of the Reverb socket once it joins `channel`. */
function joinedChannel(page: Page, channel: string): Promise<string> {
    return new Promise((resolve) => {
        page.on('websocket', (socket) => {
            socket.on('framereceived', ({ payload }) => {
                const message = JSON.parse(String(payload)) as {
                    event?: string;
                    channel?: string;
                };

                if (
                    message.event ===
                        'pusher_internal:subscription_succeeded' &&
                    message.channel === channel
                ) {
                    resolve(socket.url());
                }
            });
        });
    });
}

test('the prefixes page joins the private settings channel over a secure socket', async ({
    page,
    baseURL,
}) => {
    await logIn(page, 'test', 'password', /\/reports\/printing$/);

    const joined = joinedChannel(page, 'private-settings');
    await page.goto('/settings/photo-number-prefixes');

    const socketUrl = new URL(await joined);
    // Secure WebSocket whenever the app itself is served over HTTPS.
    const appIsHttps = new URL(baseURL ?? '').protocol === 'https:';
    expect(socketUrl.protocol).toBe(appIsHttps ? 'wss:' : 'ws:');
});

test('the server refuses a channel the user has no permission for', async ({
    page,
}) => {
    await logIn(page, 'test-staff', '1234', /\/entries\/waiting$/);

    // The same request Echo sends to join a private channel, with the
    // session's CSRF token.
    const cookies = await page.context().cookies();
    const xsrf = decodeURIComponent(
        cookies.find((cookie) => cookie.name === 'XSRF-TOKEN')?.value ?? '',
    );
    const join = async (channel: string): Promise<number> => {
        const response = await page.request.post('/broadcasting/auth', {
            form: { socket_id: '1234.5678', channel_name: channel },
            headers: { 'X-XSRF-TOKEN': xsrf },
        });

        return response.status();
    };

    // Staff may follow entries but not roles (TDR-018 channel table).
    expect(await join('private-entries')).toBe(200);
    expect(await join('private-roles')).toBe(403);
});
