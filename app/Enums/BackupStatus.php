<?php

namespace App\Enums;

/**
 * The result of the last backup run, stored in `system_status.last_backup`
 * (schema.md, TDR-016).
 */
enum BackupStatus: string
{
    case Success = 'success';
    case Failed = 'failed';
}
