<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Output\BackupNoticeData;
use App\DataTransferObjects\Output\BackupResultData;

/**
 * The daily backup of the SQLite database to the owner's Google Drive
 * (TDR-016, T-018).
 */
interface BackupServiceContract
{
    /**
     * Makes a backup now: a VACUUM INTO snapshot zipped on the local `backups`
     * disk, then every local copy not yet on Google Drive is uploaded, then
     * copies older than 30 days are removed. Used before every update
     * (TDR-017 step 1). The result is stored in `system_status.last_backup`.
     */
    public function backUp(): BackupResultData;

    /**
     * What the scheduler runs every minute: a backup when none was made after
     * 14:00 Cairo time today (the daily run, or its catch-up), or only the
     * upload of waiting copies. After a failure it waits an hour before trying
     * again. Returns null when nothing was due.
     */
    public function backUpIfDue(): ?BackupResultData;

    /**
     * The last stored result, if any backup ran yet.
     */
    public function lastResult(): ?BackupResultData;

    /**
     * The failed-backup banner (PRD 03 D3-42, design-system.md DS-36, T-026):
     * shown while the last backup failed or a copy still waits to be
     * uploaded; null when there is nothing to show. Who may see it is checked
     * by the caller ("See backup status").
     */
    public function notice(): ?BackupNoticeData;
}
