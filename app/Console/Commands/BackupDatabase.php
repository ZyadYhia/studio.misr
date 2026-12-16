<?php

namespace App\Console\Commands;

use App\Contracts\Services\BackupServiceContract;
use App\DataTransferObjects\Output\BackupResultData;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

/**
 * The one backup command (TDR-016, T-018). Without options it backs up now, as
 * before every update (TDR-017 step 1, T-020). With `--scheduled`, run by the
 * scheduler every minute, it backs up only when due: after 14:00 Cairo time
 * with no copy yet today, or to upload waiting copies; after a failure it
 * waits an hour. Exits with failure when the backup or its upload failed.
 */
#[Signature('backup:database {--scheduled : Back up only when a backup is due}')]
#[Description('Back up the database to the local disk and Google Drive')]
class BackupDatabase extends Command
{
    public function handle(BackupServiceContract $backups): int
    {
        $result = $this->option('scheduled') ? $backups->backUpIfDue() : $backups->backUp();

        if ($result === null) {
            $this->components->info('No backup is due.');

            return self::SUCCESS;
        }

        return $this->report($result);
    }

    private function report(BackupResultData $result): int
    {
        if ($result->failed()) {
            $this->components->error('Backup failed: '.($result->error ?? 'a copy is still waiting to be uploaded.'));

            if ($result->pendingUpload) {
                $this->components->warn('A local copy is kept and will be uploaded on the next run.');
            }

            return self::FAILURE;
        }

        $this->components->info('Backup made and uploaded to Google Drive.');

        return self::SUCCESS;
    }
}
