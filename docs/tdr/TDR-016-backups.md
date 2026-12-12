# TDR-016 — Backups and Restore

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Context

All data lives in one SQLite file on the host (TDR-006, TDR-007). Nothing is ever deleted (PRD 00 D12), and the activity log is kept forever (TDR-011), so the file only grows. If the host fails, everything not backed up elsewhere is lost.

## Decision

- **Frequency: daily.**
- **Destination: Google Drive**, on the **studio owner's** Google account.
- **Retention: keep the last 30 days** of backups.
- **Tool: `spatie/laravel-backup`**, latest compatible version (TDR-001), with a Google Drive storage adapter. It schedules the backup and removes copies older than 30 days.
- **No encryption** of the backup file.
- **If the upload fails** (e.g. no internet): the backup is **kept locally on the host** and uploaded on the next run, so no day is lost. A **notice is shown inside the system** to the super admin and studio owner that a backup failed.

## Consequences / notes

- **Data loss window:** at most one day of entries if the host's disk fails.
- **Internet:** the host has internet most of the time. If it is offline at backup time, the local copy waits for the next run (decision above).
- **Unencrypted customer data in Google Drive:** backups contain customer names and mobile numbers; access to them depends on the security of the owner's Google account. Accepted.
- **SQLite-safe copy:** with WAL mode on (TDR-006), the backup must use SQLite's own backup method (e.g. `VACUUM INTO` or the backup API), not a raw file copy while the app is running.
- **Restore** must be tested once before go-live and documented.

## Open points

None.
