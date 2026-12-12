# T-018 — Daily Backups and Failed-Backup Notice

| | |
|---|---|
| Status | To do |
| Depends on | T-003, T-004, T-005, T-007 |
| References | TDR-016; TDR-006 (WAL, SQLite file); TDR-011 (failed backup in the log); TDR-017 step 1 (backup before update); TDR-018 (live notice); architecture.md §4 "Backups", §5, §7 (scheduler); schema.md `system_status`; design-system.md DS-13, §5 "Failed backup"; PRD 00 D12 |

## Goal

The database is backed up every day to the studio owner's Google Drive, the last 30 days are kept, a failed upload is never lost, and the owner and super admin see a notice inside the system when a backup fails. The same backup can be run by command before every update.

## Scope

In:
- `spatie/laravel-backup` with a Google Drive disk, SQLite-safe copy, daily schedule, 30-day retention.
- Local copy when the upload fails, uploaded on the next run.
- `system_status.last_backup`, the failed-backup notice, activity log row, live update.
- A restore procedure, written and tested once in development.

Out:
- Running the scheduler container on the studio host and the restore test on the host (T-019).
- Calling the backup in the update flow (T-020).
- Encryption: not wanted (TDR-016).

## Steps

1. Install **`spatie/laravel-backup`** and the Google Drive storage adapter (latest compatible, TDR-001; package choice: open question 2). Credentials of the **owner's Google account** live only in `.env`, never in git.
2. **What is backed up:** the SQLite database. The copy is made with SQLite's own backup method (`VACUUM INTO` or the backup API), **never a raw file copy** while the app runs in WAL mode (TDR-016, TDR-006).
3. **Destinations:** a local disk on the host **and** Google Drive. If the Google upload fails (e.g. no internet), the local copy stays and is **uploaded on the next run**, so no day is lost (TDR-016).
4. **Retention:** keep the **last 30 days** on Google Drive; older copies are removed by the package's cleanup. Local copies waiting for upload are kept until uploaded.
5. **Schedule** (architecture.md §7): the backup and cleanup run from **Laravel's scheduler**, daily, at the time from open question 1. In development: `php artisan schedule:work`; on the host the scheduler container (T-019).
6. **One backup command** used by the schedule and by the update flow (TDR-017 step 1, T-020), returning a clear success / failure exit code.
7. **Result in `system_status`** (schema.md): after every run write key `last_backup` = `{status, at (UTC), pending_upload, error}`. Stored in the database so the notice survives restarts.
8. **Failed-backup notice** (TDR-016): shown to the **studio owner and the super admin** only, while the last result is failed or an upload is pending; it disappears after the next fully successful run. Style: the "failed backup" status colour (soft red badge, DS-13, design-system §5), never a solid button colour. Where it appears: open question 3.
9. **Activity log** (TDR-011, architecture.md §5): a failed backup is logged from a listener on the package's failure events through `ActivityLogService`.
10. **Live update** (TDR-018): the result is broadcast on the backup-status channel (T-007) after it is saved, so open owner / super admin screens show or hide the notice at once. "عميل" and staff receive nothing (channel permission: open question 3).
11. **Restore procedure:** write the steps in `docs/engineering/` (stop the app, replace the SQLite file in the volume from a chosen backup, start the app, check) and test it once in development. The host test is in T-019 (TDR-016: tested before go-live).
12. Tests: Pest for the SQLite-safe copy (WAL data present), success and failure results in `system_status`, pending upload sent on the next run, 30-day cleanup, notice visible only to owner / super admin, activity row on failure, broadcast; Vitest for the notice component; Playwright for: a failed backup is simulated → the owner sees the notice, staff don't.

## Open questions (answer before starting)

1. **Backup time:** the master PC may be off at night. At what time of day should the daily backup run (e.g. during working hours), and what if the PC was off at that time — run when it next starts?
2. **Google Drive adapter:** which adapter package is used with `spatie/laravel-backup`, and how is the owner's Google account connected (e.g. OAuth client + refresh token in `.env`)? To be recorded in TDR-016.
3. **Where the notice appears and who receives it:** a banner on every page for owner / super admin, or only on some screens (e.g. the home page)? The PRD 03 permission table has no "see backup status" permission: add one for owner and super admin, or tie it to an existing one (e.g. "Manage system settings")?

## Acceptance criteria

- [ ] A daily backup of the SQLite database, made with SQLite's backup method, reaches the owner's Google Drive — tested.
- [ ] Only the last 30 days are kept on Google Drive — tested.
- [ ] When the upload fails, the local copy is kept and uploaded on the next run — tested.
- [ ] `system_status.last_backup` records every result; the failed-backup notice shows only to owner and super admin, live, and clears after a successful run — tested.
- [ ] A failed backup is in the activity log.
- [ ] One backup command exists for the schedule and the update flow.
- [ ] The restore procedure is documented and was tested once in development.
- [ ] No Google credentials in git.
- [ ] Definition of Done (tasks/README.md) met.
