# T-018 — Daily Backups to Google Drive

| | |
|---|---|
| Status | To do — 2 open questions |
| Type | Feature |
| Depends on | T-003, T-004 |
| Related | T-019 (scheduler container, restore on the host), T-020 (calls the backup before an update), T-026 (failed-backup notice, reads the result written here) |
| References | TDR-016; TDR-006 (WAL, SQLite file); TDR-011 (failed backup in the log); TDR-017 step 1 (backup before update); architecture.md §4 "Backups", §5, §7 (scheduler); schema.md `system_status`; PRD 00 D12 |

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

1. Install **`spatie/laravel-backup`** and the Google Drive storage adapter (latest compatible, TDR-001; package choice: open question 2). Credentials of the **owner's Google account** live only in `.env`, never in git.
2. **What is backed up:** the SQLite database. The copy is made with SQLite's own backup method (`VACUUM INTO` or the backup API), **never a raw file copy** while the app runs in WAL mode (TDR-016, TDR-006).
3. **Destinations:** a local disk on the host **and** Google Drive. If the Google upload fails (e.g. no internet), the local copy stays and is **uploaded on the next run**, so no day is lost (TDR-016).
4. **Retention:** keep the **last 30 days** on Google Drive; older copies are removed by the package's cleanup. Local copies waiting for upload are kept until uploaded.
5. **Schedule** (architecture.md §7): the backup and cleanup run from **Laravel's scheduler**, daily, at the time from open question 1. In development: `php artisan schedule:work`; on the host the scheduler container (T-019).
6. **One backup command** used by the schedule and by the update flow (TDR-017 step 1, T-020), returning a clear success / failure exit code.
7. **Result in `system_status`** (schema.md): after every run write key `last_backup` = `{status, at (UTC), pending_upload, error}`. Stored in the database so the result survives restarts; the notice that reads it is T-026.
8. **Activity log** (TDR-011, architecture.md §5): a failed backup is logged from a listener on the package's failure events through `ActivityLogService`.
9. **Restore procedure:** write the steps in `docs/engineering/` (stop the app, replace the SQLite file in the volume from a chosen backup, start the app, check) and test it once in development. The host test is in T-019 (TDR-016: tested before go-live).
10. Tests: Pest for the SQLite-safe copy (WAL data present), success and failure results in `system_status`, pending upload sent on the next run, 30-day cleanup, activity row on failure.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

1. **Backup time:** the master PC may be off at night. At what time of day should the daily backup run (e.g. during working hours), and what if the PC was off at that time — run when it next starts?
2. **Google Drive adapter:** which adapter package is used with `spatie/laravel-backup`, and how is the owner's Google account connected (e.g. OAuth client + refresh token in `.env`)? To be recorded in TDR-016.

## Acceptance criteria

- [ ] A daily backup of the SQLite database, made with SQLite's backup method, reaches the owner's Google Drive — tested.
- [ ] Only the last 30 days are kept on Google Drive — tested.
- [ ] When the upload fails, the local copy is kept and uploaded on the next run — tested.
- [ ] `system_status.last_backup` records every result (status, time, pending upload, error) — tested.
- [ ] A failed backup is in the activity log.
- [ ] One backup command exists for the schedule and the update flow.
- [ ] The restore procedure is documented and was tested once in development.
- [ ] No Google credentials in git.
- [ ] Definition of Done (tasks/README.md) met.
