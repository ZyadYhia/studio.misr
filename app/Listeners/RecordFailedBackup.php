<?php

namespace App\Listeners;

use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use Illuminate\Contracts\Config\Repository as ConfigRepository;
use Spatie\Backup\Events\BackupHasFailed;

/**
 * Logs every failed backup (TDR-011, TDR-016, architecture.md §5):
 * `backup.upload_failed` when the copy was made but uploading it to Google
 * Drive failed, `backup.failed` when the copy itself could not be made.
 */
class RecordFailedBackup
{
    public function __construct(
        private readonly ActivityLogServiceContract $activityLog,
        private readonly ConfigRepository $config,
    ) {}

    public function handle(BackupHasFailed $event): void
    {
        $uploadFailed = $event->diskName !== null
            && $event->diskName === $this->config->string('backup.studio.upload_disk');

        $this->activityLog->record(new ActivityData(
            action: $uploadFailed ? 'backup.upload_failed' : 'backup.failed',
            new: ['error' => $event->exception->getMessage()],
        ));
    }
}
