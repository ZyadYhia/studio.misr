import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

/*
 * The failed-backup banner (T-026; PRD 03 D3-42; TDR-016, TDR-018;
 * design-system.md DS-36). A backup result is simulated: `php artisan
 * tinker` stores it in `system_status.last_backup` and broadcasts
 * `backup.status_changed`, as the backup service does after a run (no real
 * Google Drive). The row there before the test is put back afterwards. Needs
 * Reverb running next to the app (`php artisan reverb:start`). Uses the local
 * / CI test accounts from DatabaseSeeder: `test` (studio owner, password
 * `password`) and `test-staff` (staff, PIN 1234).
 */

test.describe.configure({ mode: 'serial' });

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

function tinker(code: string): string {
    return execFileSync('php', ['artisan', 'tinker', '--execute', code], {
        encoding: 'utf8',
    });
}

/**
 * PHP that decodes this JSON text. It travels base64-encoded in single
 * quotes, so nothing in it (a `$`, a quote, a backslash) is read as PHP.
 */
function phpJsonDecode(json: string): string {
    return `json_decode(base64_decode('${Buffer.from(json).toString('base64')}'), true)`;
}

/** Stores a backup result and broadcasts it, as the backup service does. */
function saveBackupResult(value: Record<string, unknown>): void {
    tinker(`
        $row = app(App\\Contracts\\Repositories\\SystemStatusRepositoryContract::class)
            ->put('last_backup', ${phpJsonDecode(JSON.stringify(value))});
        broadcast(new App\\Events\\BackupStatusChanged($row->id));
    `);
}

let original: string;

test.beforeAll(() => {
    original = tinker(
        `echo json_encode(App\\Models\\SystemStatus::query()->where('key', 'last_backup')->first()?->value);`,
    ).trim();
});

test.afterAll(() => {
    tinker(`
        $value = ${phpJsonDecode(original)};
        $value === null
            ? App\\Models\\SystemStatus::query()->where('key', 'last_backup')->delete()
            : App\\Models\\SystemStatus::query()->where('key', 'last_backup')->update(['value' => json_encode($value)]);
    `);
});

function waitForBackupChannel(page: Page): Promise<void> {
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
                    message.channel === 'private-backup-status'
                ) {
                    resolve();
                }
            });
        });
    });
}

test('a failed backup shows live to the owner, never to staff, and a successful run clears it', async ({
    browser,
}) => {
    saveBackupResult({
        status: 'success',
        at: new Date().toISOString(),
        pending_upload: false,
        copy_made: true,
        error: null,
    });

    const owner = await (await browser.newContext()).newPage();
    const staff = await (await browser.newContext()).newPage();

    await logIn(owner, 'test', 'password', /\/reports\/printing$/);
    await logIn(staff, 'test-staff', '1234', /\/entries\/waiting$/);

    const joined = waitForBackupChannel(owner);
    await owner.reload();
    await joined;

    const ownerNotice = owner.locator('[data-test="backup-notice"]');
    await expect(ownerNotice).toHaveCount(0);

    saveBackupResult({
        status: 'failed',
        at: new Date().toISOString(),
        pending_upload: false,
        copy_made: false,
        error: 'disk I/O error',
    });

    await expect(ownerNotice).toBeVisible();
    await expect(ownerNotice).toContainText('فشلت آخر نسخة احتياطية (اليوم');
    await expect(ownerNotice).toHaveAttribute('data-upload-waiting', 'false');

    // On every page of the shell.
    await owner.goto('/activity');
    await expect(ownerNotice).toBeVisible();

    // Staff never see it, not even after a reload.
    await staff.reload();
    await expect(staff.locator('[data-test="backup-notice"]')).toHaveCount(0);

    // The copy is made but the upload waits: the other text.
    saveBackupResult({
        status: 'failed',
        at: new Date().toISOString(),
        pending_upload: true,
        copy_made: true,
        error: 'Could not resolve host',
    });
    await expect(ownerNotice).toHaveAttribute('data-upload-waiting', 'true');
    await expect(ownerNotice).toContainText('Google Drive');

    saveBackupResult({
        status: 'success',
        at: new Date().toISOString(),
        pending_upload: false,
        copy_made: true,
        error: null,
    });
    await expect(ownerNotice).toHaveCount(0);
});

test('the date of an earlier failure is drawn year first in Arabic (DS-36)', async ({
    page,
}) => {
    saveBackupResult({
        status: 'failed',
        at: '2026-12-20T01:00:00Z',
        pending_upload: false,
        copy_made: false,
        error: 'disk I/O error',
    });
    await logIn(page, 'test', 'password', /\/reports\/printing$/);

    const text = page.locator('[data-test="backup-notice"] span');
    await expect(text).toContainText('2026-12-20');
    await expect(text).toContainText('فشلت آخر نسخة احتياطية');

    // Where each part is drawn, not the order of the characters in the text.
    const [year, month, day] = await text.evaluate((element) => {
        const node = element.firstChild as Text;
        const start = node.data.indexOf('2026-12-20');

        return [
            [0, 4],
            [5, 7],
            [8, 10],
        ].map(([from = 0, to = 0]) => {
            const range = document.createRange();
            range.setStart(node, start + from);
            range.setEnd(node, start + to);

            return range.getBoundingClientRect().left;
        });
    });

    expect(year).toBeLessThan(month ?? 0);
    expect(month).toBeLessThan(day ?? 0);
});
