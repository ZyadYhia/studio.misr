# TDR-016 — Backups and Restore

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |
| Last updated | 2026-12-12 (time, Google Drive connection, notice; T-018, T-026) |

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
- **If the upload fails** (e.g. no internet): the backup is **kept locally on the host** and uploaded on the next run, so no day is lost. A **notice is shown inside the system** to the super admin and studio owner that a backup failed: a soft red banner at the top of every page, for users with the "See backup status" permission (PRD 03 D3-42, D3-43; T-026).

## Consequences / notes

- **Data loss window:** at most one day of entries if the host's disk fails.
- **Internet:** the host has internet most of the time. If it is offline at backup time, the local copy waits for the next run (decision above).
- **Unencrypted customer data in Google Drive:** backups contain customer names and mobile numbers; access to them depends on the security of the owner's Google account. Accepted.
- **SQLite-safe copy:** with WAL mode on (TDR-006), the backup must use SQLite's own backup method (e.g. `VACUUM INTO` or the backup API), not a raw file copy while the app is running.
- **Restore** must be tested once before go-live and documented.

## Open points

None.
