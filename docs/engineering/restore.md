# Restore from a backup

| | |
|---|---|
| Status | Written 2026-12-16 (T-018); test in development by the user, tracked in T-029; test on the studio host in T-019 |
| References | TDR-016 (backups, restore tested before go-live); TDR-006 (SQLite file, WAL); TDR-017 (rollback after a failed update) |

A backup is a zip named after the time it was made in UTC (`2026-12-16-12-00-00.zip` = 14:00 Cairo time). It holds one file, `database.sqlite`: a complete copy of the database made with SQLite's `VACUUM INTO` (TDR-016). Restoring is replacing the app's database file with that file.

The copies are in two places:

- **On the host:** `storage/app/private/backups/<APP_NAME>/`, the last 30 days, plus any copy not yet uploaded.
- **On the studio owner's Google Drive:** the `<APP_NAME>` folder inside `GOOGLE_DRIVE_FOLDER`, the last 30 days.

## Steps (development, Herd)

The app's database is `database/database.sqlite`.

1. **Choose the backup.** Take the zip from `storage/app/private/backups/<APP_NAME>/`, or download it from Google Drive.
2. **Stop the app.**
   - `php artisan down`
   - Stop every process that uses the database: `composer dev` (or `php artisan dev`), `php artisan schedule:work`, any `php artisan tinker`.
3. **Keep the current database aside**, in case it is needed later:

   ```bash
   mkdir -p ~/studio-misr-before-restore
   mv database/database.sqlite database/database.sqlite-wal database/database.sqlite-shm ~/studio-misr-before-restore/ 2>/dev/null
   ```

4. **Put the backup in place:**

   ```bash
   unzip -o /path/to/2026-12-16-12-00-00.zip database.sqlite -d database/
   ```

5. **Check the file:**

   ```bash
   sqlite3 database/database.sqlite "PRAGMA integrity_check;"
   ```

   It must print `ok`.
6. **Start the app:** start the processes stopped in step 2, then `php artisan up`.
7. **Check:** log in, and check that the latest entries made before the backup's time are there, and that nothing made after it is.

## Steps (studio host)

Written and tested on the host in T-019: the same steps, with the SQLite file in the Docker named volume (TDR-006) and the containers stopped instead of the processes.
