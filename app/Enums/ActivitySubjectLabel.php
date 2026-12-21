<?php

namespace App\Enums;

/**
 * A fixed, translated text shown as a history row's subject when it isn't a
 * named record (PRD 03 D3-53).
 */
enum ActivitySubjectLabel: string
{
    case PhotoNumberPrefixes = 'photo_number_prefixes';
    case GoogleDriveUpload = 'google_drive_upload';
    case BackupCopy = 'backup_copy';
}
