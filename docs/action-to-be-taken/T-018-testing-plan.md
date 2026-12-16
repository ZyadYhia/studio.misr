# T-018 — Testing plan: daily backups

| | |
|---|---|
| Status | Open — to be done by the user |
| Task | [T-018](../engineering/tasks/T-018-daily-backups.md) (Done); tracked in [T-029](../engineering/tasks/T-029-manual-testing-by-the-user.md) |
| References | TDR-016; TDR-011; [restore.md](../engineering/restore.md); architecture.md §7 |
| Written | 2026-12-16 |

The automated checks already pass (`composer check`, `npm run build`, `npm run test:e2e`; 17 Pest tests in `tests/Feature/Backup/BackupTest.php`). This plan covers what only a person can check by hand. Tests 1 – 4 are done now in development (Herd); test 5 waits for the owner's Google credentials (T-019).

**Before starting:** copy `database/database.sqlite` somewhere safe, so the development data can be put back whatever happens.

Expected while the Google keys in `.env` are empty: every run says **"Backup failed"** because the upload can't happen, and the local copy is still made. This is correct.

## 1. Restore from a backup

Moved out of T-018's acceptance criteria on 2026-12-16 (TDR-016: restore tested before go-live).

| # | Step | Expected |
|---|---|---|
| 1.1 | Log in and add something you can recognise later (e.g. change a photo number prefix, or note the latest activity row). | — |
| 1.2 | `php artisan backup:database` | A zip appears in `storage/app/private/backups/<APP_NAME>/` (named with the UTC time). |
| 1.3 | Make a second change after the backup (something that should disappear after the restore). | — |
| 1.4 | Follow every step of [restore.md](../engineering/restore.md) "Steps (development, Herd)" with the zip from 1.2. | `PRAGMA integrity_check` prints `ok`. |
| 1.5 | Open the app and log in. | The change from 1.1 is there; the change from 1.3 is gone. |
| 1.6 | Note any step in restore.md that was unclear or wrong. | Tell Claude, so restore.md is corrected. |

**Pass:** 1.4 and 1.5 as expected → tick it in T-029.

## 2. The backup command and its result

| # | Step | Expected |
|---|---|---|
| 2.1 | `php artisan backup:database` | "Backup failed: …" plus "A local copy is kept and will be uploaded on the next run."; exit code 1 (`echo $?`). |
| 2.2 | `php artisan tinker --execute="dump(App\Models\SystemStatus::firstWhere('key','last_backup')?->value);"` | `status` `failed`, `at` the current UTC time, `pending_upload` `true`, `error` filled. |
| 2.3 | Open the activity history (or the `activity_log` table). | A `backup.upload_failed` row with no user and the error. |
| 2.4 | `unzip -l` the newest zip. | Exactly one file: `database.sqlite`. |

## 3. The schedule

| # | Step | Expected |
|---|---|---|
| 3.1 | `php artisan schedule:list` | `backup:database --scheduled` every minute. |
| 3.2 | Before 14:00 Cairo time, more than an hour after the last failed run: `php artisan backup:database --scheduled` | It only retries the waiting upload: "Backup failed: …", **no new zip**, one more `backup.upload_failed` row. |
| 3.3 | Within an hour after a failed run: `php artisan backup:database --scheduled` | "No backup is due." (it waits an hour before retrying). |
| 3.4 | Leave `php artisan schedule:work` running across 14:00 Cairo time. | A new zip at 14:00 (or at the first minute an hour after the last failure, if that is later); then at most one retry per hour, never one every minute. |

## 4. Local copies kept

| # | Step | Expected |
|---|---|---|
| 4.1 | Check `storage/app/private/backups/` after several runs. | Every copy not yet uploaded is still there (none are removed while Google Drive is unreachable). |
| 4.2 | `git status` | No zip, snapshot or Google key shows up (everything under `storage/app/private/` is ignored). |

## 5. Real Google Drive upload (later, T-019)

Needs the studio owner's OAuth client id / secret and refresh token, set only in `.env` (`GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`, optional `GOOGLE_DRIVE_FOLDER`).

| # | Step | Expected |
|---|---|---|
| 5.1 | Fill the keys, then `php artisan config:clear` and `php artisan backup:database` | "Backup made and uploaded to Google Drive."; `last_backup.status` `success`, `pending_upload` `false`. |
| 5.2 | Open the owner's Google Drive. | A `<APP_NAME>` folder with the new zip, and every copy that was waiting locally. |
| 5.3 | Download one zip from Google Drive and restore it as in test 1. | Same result as 1.5. |
| 5.4 | Disconnect the internet, run the command, reconnect, run it again. | First run: failed, copy kept; second run: success, the waiting copy is on Google Drive. |

## Results

| Test | Date | Result | Notes |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
