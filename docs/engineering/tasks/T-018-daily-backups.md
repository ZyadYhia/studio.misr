# T-018 — Daily Backups to Google Drive

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-003, T-004 |
| Related | T-019 (scheduler container, restore on the host), T-020 (calls the backup before an update), T-026 (failed-backup notice, reads the result written here) |
| References | TDR-016 (incl. time and Google Drive connection, 2026-12-12); TDR-006 (WAL, SQLite file); TDR-011 (failed backup in the log); TDR-017 step 1 (backup before update); architecture.md §4 "Backups", §5, §7 (scheduler); schema.md `system_status`; PRD 00 D12 |

## WHAT — the problem

There are no backups. If the master PC's disk fails, all customer captions are lost; nothing copies the database to the owner's Google Drive (TDR-016).

The failed-backup notice was split out to T-026 on 2026-12-12; this task records each result so T-026 can show it.

## WHY — why it matters, and why now

No data is ever deleted (PRD 00 D12), so the database only grows in value. TDR-016 requires daily backups, and TDR-017 requires a backup before every update (T-020).

It comes now in the build order because T-019, T-020, T-026 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

The database is backed up every day to the studio owner's Google Drive, the last 30 days are kept, a failed upload is never lost, and every result is recorded for the failed-backup notice (T-026). The same backup can be run by command before every update.

### Scope

In:
- `spatie/laravel-backup` with a Google Drive disk, SQLite-safe copy, daily schedule, 30-day retention.
- Local copy when the upload fails, uploaded on the next run.
- `system_status.last_backup` and the activity log row for a failed backup.
- A restore procedure, written and tested once in development.

Out:
- The failed-backup notice and its live update (T-026).
- Running the scheduler container on the studio host and the restore test on the host (T-019).
- Calling the backup in the update flow (T-020).
- Encryption: not wanted (TDR-016).

### Data changes

None. Writes `system_status` key `last_backup` (schema.md `system_status`).

### Steps

1. Install **`spatie/laravel-backup`** and **`masbug/flysystem-google-drive-ext`** (latest compatible, TDR-001), with a Google Drive disk using the owner's **OAuth client id / secret and refresh token** (TDR-016). These credentials live only in `.env`, never in git.
2. **What is backed up:** the SQLite database. The copy is made with SQLite's own backup method (`VACUUM INTO` or the backup API), **never a raw file copy** while the app runs in WAL mode (TDR-016, TDR-006).
3. **Destinations:** a local disk on the host **and** Google Drive. If the Google upload fails (e.g. no internet), the local copy stays and is **uploaded on the next run**, so no day is lost (TDR-016).
4. **Retention:** keep the **last 30 days** on Google Drive; older copies are removed by the package's cleanup. Local copies waiting for upload are kept until uploaded.
5. **Schedule** (architecture.md §7): the backup and cleanup run from **Laravel's scheduler**, daily at **14:00 Cairo time** (one config value). **Catch-up:** when the scheduler runs and no backup has been made for the current Cairo day after 14:00 (e.g. the PC was off at 14:00), the backup runs right away (TDR-016). In development: `php artisan schedule:work`; on the host the scheduler container (T-019).
6. **One backup command** used by the schedule and by the update flow (TDR-017 step 1, T-020), returning a clear success / failure exit code.
7. **Result in `system_status`** (schema.md): after every run write key `last_backup` = `{status, at (UTC), pending_upload, error}`. Stored in the database so the result survives restarts; the notice that reads it is T-026.
8. **Activity log** (TDR-011, architecture.md §5): a failed backup is logged from a listener on the package's failure events through `ActivityLogService`.
9. **Restore procedure:** write the steps in `docs/engineering/` (stop the app, replace the SQLite file in the volume from a chosen backup, start the app, check) and test it once in development. The host test is in T-019 (TDR-016: tested before go-live).
10. Tests: Pest for the SQLite-safe copy (WAL data present), the 14:00 schedule and the catch-up run (PC off at 14:00 → runs on next start, only once per Cairo day), success and failure results in `system_status`, pending upload sent on the next run, 30-day cleanup, activity row on failure.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Backup time** (open question 1): daily at **14:00 Cairo time**; if the PC was off then, the backup runs as soon as the scheduler is running again and no backup exists for that Cairo day. Recorded in TDR-016.
- **Google Drive adapter** (open question 2): `masbug/flysystem-google-drive-ext` (latest compatible) with the owner's OAuth client id / secret and refresh token in `.env`. Recorded in TDR-016.

Decided while building:

- **Decided while building (2026-12-16, with the user):** the copy is made with **`VACUUM INTO`** into a temporary file that the package zips; the package's `sqlite3 .dump` is not used (step 2, step 9). Recorded in TDR-016.
- **Decided while building (2026-12-16, with the user):** local copies are kept in `storage/app/private/backups` (`backups` disk) for **the last 30 days**, like Google Drive; a copy not yet uploaded is kept until it is uploaded (steps 3, 4). Recorded in TDR-016.
- **Decided while building (2026-12-16, with the user):** the scheduler checks every minute; a failed backup or upload is retried **every hour** until it succeeds (step 5). Recorded in TDR-016 and architecture.md §7.
- **Decided while building (2026-12-16, with the user):** the package's e-mail notifications are turned off. Recorded in TDR-016.
- **Decided while building (2026-12-16, with the user):** the command is `php artisan backup:database`; with `--scheduled` it runs only when due (step 6). Recorded in TDR-016 and architecture.md §7.
- **Decided while building (2026-12-16, with the user):** activity actions `backup.failed` (no copy made) and `backup.upload_failed` (local copy made, upload failed) (step 8). Recorded in TDR-011.
- **Decided while building (2026-12-16, with the user):** no real Google Drive upload is tried in this task; Pest tests use a fake disk. The first real upload is checked when the owner's credentials are set (T-019).
- **Decided while building (2026-12-16, with the user):** the restore procedure is tested in development by the user, following the written steps. **Changed (2026-12-16):** T-018 is closed; the restore test and the other manual tests moved to **T-029** ([testing plan](../../action-to-be-taken/T-018-testing-plan.md)) (TDR-014).
- **Decided while building (2026-12-16, with the user):** classes that extend spatie/laravel-backup (the 30-day cleanup strategy `KeepRecentBackups`) live in a new `app/Backup/` folder, not in `app/Services/` (whose classes must all be services). Recorded in architecture.md §6.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [x] A daily backup of the SQLite database, made with SQLite's backup method, reaches the owner's Google Drive — tested (`tests/Feature/Backup/BackupTest.php`, with a fake Google Drive disk; the first real upload is checked in T-019, decided 2026-12-16).
- [x] Only the last 30 days are kept on Google Drive — tested (also locally; a copy not yet uploaded is kept).
- [x] When the upload fails, the local copy is kept and uploaded on the next run — tested.
- [x] `system_status.last_backup` records every result (status, time, pending upload, error) — tested.
- [x] A failed backup is in the activity log (`backup.failed`, `backup.upload_failed`) — tested.
- [x] One backup command exists for the schedule and the update flow (`backup:database`, `--scheduled`) — tested.
- [x] The restore procedure is documented (`docs/engineering/restore.md`). ~~… and was tested once in development.~~ **Changed (2026-12-16, with the user):** the test in development moved to T-029.
- [x] No Google credentials in git (only empty keys in `.env.example`) — tested.
- [x] Definition of Done (tasks/README.md) met: `composer check`, `npm run build` and `npm run test:e2e` passed on 2026-12-16.
