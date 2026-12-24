<?php

namespace App\DataTransferObjects\Output;

use App\Enums\BackupStatus;
use Carbon\CarbonImmutable;
use Spatie\LaravelData\Data;

/**
 * The result of a backup run, as stored in `system_status.last_backup`
 * (schema.md, TDR-016). The failed-backup notice (T-026) reads it.
 */
class BackupResultData extends Data
{
    /**
     * @param  CarbonImmutable  $at  When the run ended (UTC); kept from the failed copy when a later run only uploaded older ones (TDR-016).
     * @param  bool  $pendingUpload  A local copy still waits to be uploaded to Google Drive.
     * @param  string|null  $error  Why the run failed, if it did.
     * @param  bool  $copyMade  False when the last copy failed, so the notice can say which case it is (T-026, TDR-016).
     */
    public function __construct(
        public BackupStatus $status,
        public CarbonImmutable $at,
        public bool $pendingUpload,
        public ?string $error,
        public bool $copyMade,
    ) {}

    public function failed(): bool
    {
        return $this->status === BackupStatus::Failed;
    }
}
