# TDR-016 — Backups and Restore

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |
| Last updated | 2026-12-24 (a failed copy stays failed after an upload-only run, T-026); 2026-12-23 (notice texts and `copy_made`, T-026); 2026-12-16 (copy method, local copies, retries, no e-mails, command; T-018) |

## Context

All data lives in one SQLite file on the host (TDR-006, TDR-007). Nothing is ever deleted (PRD 00 D12), and the activity log is kept forever (TDR-011), so the file only grows. If the host fails, everything not backed up elsewhere is lost.

## Decision

- **Frequency: daily.**
- **Time (decided with the user on 2026-12-12, T-018):** every day at **14:00 Cairo time**, during working hours, because the master PC may be off at night. **Catch-up:** if the PC was off at 14:00, the backup runs as soon as the scheduler is running again and no backup has been made for that Cairo day yet. The time is one config value, so it can be moved later.
- **Destination: Google Drive**, on the **studio owner's** Google account.
- **Retention: keep the last 30 days** of backups.
- **Tool: `spatie/laravel-backup`**, latest compatible version (TDR-001), with a Google Drive storage adapter. It schedules the backup and removes copies older than 30 days.
- **Google Drive connection (decided with the user on 2026-12-12, T-018):** a Flysystem Google Drive adapter (`masbug/flysystem-google-drive-ext`, latest compatible version, TDR-001) using an **OAuth client (client id + secret) and a refresh token** of the owner's Google account, all in `.env`, never in git.
- **No encryption** of the backup file.
- **How the copy is made (decided with the user on 2026-12-16, T-018):** the app makes a snapshot of the database with SQLite's **`VACUUM INTO`** into a temporary `.sqlite` file, and `spatie/laravel-backup` zips that file (the package's own SQLite dump, `sqlite3 .dump`, is not used: it writes SQL text and needs the `sqlite3` program). A restore is therefore replacing the database file with the one in the zip.
- **Local copies (decided with the user on 2026-12-16, T-018):** every backup is first saved on the host in `storage/app/private/backups` (the `backups` disk), then uploaded to Google Drive. Local copies follow the same rule as Google Drive, **the last 30 days**, except that a copy not yet uploaded is never deleted until it is uploaded.
- **Retries (decided with the user on 2026-12-16, T-018):** the scheduler checks every minute whether a backup is due. When a backup or an upload fails, it is tried again **every hour** until it succeeds (a waiting upload is retried at any hour, not only after 14:00).
- **No e-mails (decided with the user on 2026-12-16, T-018):** the package's e-mail notifications are turned off; a failed backup is shown only by the in-app notice (T-026) and the activity history (TDR-011).
- **One command (decided with the user on 2026-12-16, T-018):** `php artisan backup:database` makes a backup now (used before every update, TDR-017 step 1); `php artisan backup:database --scheduled` (run by the scheduler every minute) only makes it when it is due under the rules above.
- **If the upload fails** (e.g. no internet): the backup is **kept locally on the host** and uploaded on the next run, so no day is lost. A **notice is shown inside the system** to the super admin and studio owner that a backup failed: a soft red banner at the top of every page, for users with the "See backup status" permission (PRD 03 D3-42, D3-43; T-026). **Added (2026-12-23, decided with the user, T-026):** the banner has two texts (design-system.md DS-36): one when the copy itself failed, one when the copy was made and only its upload waits. So that they can be told apart, every result in `system_status.last_backup` also stores **`copy_made`** (false when that run's `VACUUM INTO` copy or zip failed, true otherwise; a run that only uploads waiting copies keeps the value of the run before it); a row written before T-026 without it is read as `true`. After every saved result the backup service broadcasts `backup.status_changed` (TDR-018), so open screens show or hide the banner at once. **A failed copy stays failed until a new copy is made and uploaded (decided with the user on 2026-12-24, T-026, PR #33 review):** a run that only uploads older waiting copies makes no new backup, so after a failed copy it neither clears the banner nor changes it to the upload-waiting text: `status` stays `failed` and `copy_made` stays false. When its upload works, the failed copy's `at` and `error` are kept, so the banner still shows when the copy failed and the 14:00 backup is not held back by the hourly retry; when its upload fails too, `at` and `error` are those of that run, so it is tried again after an hour.

## Consequences / notes

- **Data loss window:** at most one day of entries if the host's disk fails.
- **Internet:** the host has internet most of the time. If it is offline at backup time, the local copy waits for the next run (decision above).
- **Unencrypted customer data in Google Drive:** backups contain customer names and mobile numbers; access to them depends on the security of the owner's Google account. Accepted.
- **SQLite-safe copy:** with WAL mode on (TDR-006), the backup must use SQLite's own backup method (e.g. `VACUUM INTO` or the backup API), not a raw file copy while the app is running.
- **Restore** must be tested once before go-live and documented.

## Open points

None.
