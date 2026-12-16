<?php

namespace App\Backup;

use Spatie\Backup\BackupDestination\Backup;
use Spatie\Backup\BackupDestination\BackupCollection;
use Spatie\Backup\Config\Config;
use Spatie\Backup\Tasks\Cleanup\CleanupStrategy;

/**
 * Keeps the backups of the last N days (`keep_all_backups_for_days`, 30) and
 * deletes the older ones (TDR-016). The newest backup is never deleted, nor any
 * backup named in `$protected` (local copies not yet uploaded, T-018).
 */
class KeepRecentBackups extends CleanupStrategy
{
    /**
     * @param  list<string>  $protected  Backup paths that must not be deleted.
     */
    public function __construct(
        Config $config,
        private readonly array $protected = [],
    ) {
        parent::__construct($config);
    }

    public function deleteOldBackups(BackupCollection $backups): void
    {
        $newest = $backups->newest();
        $keepFrom = now()->subDays($this->config->cleanup->defaultStrategy->keepAllBackupsForDays);

        $backups
            ->filter(fn (Backup $backup): bool => $backup !== $newest
                && $backup->date()->lessThan($keepFrom)
                && ! in_array($backup->path(), $this->protected, true))
            ->each(fn (Backup $backup) => $backup->delete());
    }
}
