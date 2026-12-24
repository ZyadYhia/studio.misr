<?php

namespace App\Services;

use App\Backup\KeepRecentBackups;
use App\Contracts\Repositories\DatabaseSnapshotRepositoryContract;
use App\Contracts\Repositories\SystemStatusRepositoryContract;
use App\Contracts\Services\BackupServiceContract;
use App\DataTransferObjects\Output\BackupNoticeData;
use App\DataTransferObjects\Output\BackupResultData;
use App\Enums\BackupStatus;
use App\Events\BackupStatusChanged;
use App\Services\Concerns\RunsInTransactions;
use Carbon\CarbonImmutable;
use Exception;
use Illuminate\Contracts\Config\Repository as ConfigRepository;
use Illuminate\Contracts\Events\Dispatcher;
use Illuminate\Filesystem\Filesystem;
use Spatie\Backup\BackupDestination\Backup;
use Spatie\Backup\BackupDestination\BackupDestination;
use Spatie\Backup\Config\Config as BackupConfig;
use Spatie\Backup\Events\BackupHasFailed;
use Spatie\Backup\Tasks\Backup\BackupJobFactory;
use Spatie\Backup\Tasks\Cleanup\CleanupJob;
use Throwable;

/**
 * Daily backups (TDR-016, T-018):
 *
 * 1. a consistent copy of the SQLite database with `VACUUM INTO`, never a raw
 *    file copy (WAL mode, TDR-006), zipped by spatie/laravel-backup on the
 *    local `backups` disk;
 * 2. every local copy not yet on Google Drive is uploaded, so a failed upload
 *    is sent on the next run and no day is lost;
 * 3. copies older than 30 days are removed from both places, but a local copy
 *    is never removed before it is uploaded;
 * 4. the result is stored in `system_status.last_backup` for the failed-backup
 *    notice (T-026), and broadcast on the `backup-status` channel so open
 *    screens show or hide the notice at once (TDR-018).
 *
 * Failures are announced with the package's BackupHasFailed event; the
 * RecordFailedBackup listener writes them to the activity history (TDR-011).
 */
class BackupService implements BackupServiceContract
{
    use RunsInTransactions;

    public const STATUS_KEY = 'last_backup';

    public function __construct(
        private readonly DatabaseSnapshotRepositoryContract $snapshots,
        private readonly SystemStatusRepositoryContract $status,
        private readonly BackupConfig $backupConfig,
        private readonly ConfigRepository $config,
        private readonly Dispatcher $events,
        private readonly Filesystem $files,
    ) {}

    public function backUp(): BackupResultData
    {
        $error = $this->makeLocalCopy();

        return $this->finish($error, copyMade: $error === null);
    }

    public function backUpIfDue(): ?BackupResultData
    {
        $now = CarbonImmutable::now();
        $last = $this->lastResult();

        if ($last !== null && $last->failed() && $last->at->greaterThan($now->subMinutes($this->retryAfterMinutes()))) {
            return null;
        }

        if ($this->dailyBackupIsDue($now)) {
            return $this->backUp();
        }

        if ($last !== null && $last->pendingUpload) {
            return $this->finish(null, copyMade: $last->copyMade, uploadOnlyAfter: $last);
        }

        return null;
    }

    public function lastResult(): ?BackupResultData
    {
        $row = $this->status->find(self::STATUS_KEY);

        if ($row === null) {
            return null;
        }

        $value = $row->value;
        $at = $value['at'] ?? null;
        $error = $value['error'] ?? null;

        return new BackupResultData(
            status: BackupStatus::from(is_string($value['status'] ?? null) ? $value['status'] : BackupStatus::Failed->value),
            at: CarbonImmutable::parse(is_string($at) ? $at : 'now'),
            pendingUpload: (bool) ($value['pending_upload'] ?? false),
            error: is_string($error) ? $error : null,
            // Rows written before T-026 have no copy_made (TDR-016).
            copyMade: (bool) ($value['copy_made'] ?? true),
        );
    }

    public function notice(): ?BackupNoticeData
    {
        $last = $this->lastResult();

        if ($last === null || (! $last->failed() && ! $last->pendingUpload)) {
            return null;
        }

        $at = $last->at->setTimezone($this->config->string('app.display_timezone'));

        return new BackupNoticeData(
            uploadWaiting: $last->copyMade && $last->pendingUpload,
            date: $at->toDateString(),
            time: $at->format('g:i'),
            isPm: $at->format('A') === 'PM',
            isToday: $at->isSameDay(CarbonImmutable::now($at->getTimezone())),
        );
    }

    /**
     * True after 14:00 Cairo time when no local copy was made since then today
     * (the daily run, or its catch-up when the PC was off at 14:00).
     */
    private function dailyBackupIsDue(CarbonImmutable $now): bool
    {
        $timezone = $this->config->string('backup.studio.timezone');
        $dailyAt = $now->setTimezone($timezone)->setTimeFromTimeString($this->config->string('backup.studio.daily_at'));

        if ($now->lessThan($dailyAt)) {
            return false;
        }

        $newest = $this->localDestination()->newestBackup();

        return $newest === null || $newest->date()->lessThan($dailyAt);
    }

    /**
     * Returns the error message when the local copy could not be made.
     */
    private function makeLocalCopy(): ?string
    {
        $snapshot = $this->config->string('backup.studio.snapshot_path');

        try {
            $this->files->ensureDirectoryExists(dirname($snapshot));
            $this->files->delete($snapshot);
            $this->snapshots->snapshotTo($snapshot);

            BackupJobFactory::createFromConfig($this->backupConfig)
                ->dontBackupDatabases()
                ->disableSignals()
                ->run();

            return null;
        } catch (Throwable $exception) {
            $this->events->dispatch(new BackupHasFailed($this->asException($exception)));

            return $exception->getMessage();
        } finally {
            $this->files->delete($snapshot);
        }
    }

    /**
     * Uploads the waiting copies, removes old ones, stores the result and
     * broadcasts that it changed (TDR-018).
     *
     * A run that only uploads makes no new backup, so a copy that failed before
     * it stays failed, with its own time and error, until a new copy is made
     * (TDR-016, T-026).
     *
     * @param  bool  $copyMade  False when the last copy failed (T-026).
     * @param  BackupResultData|null  $uploadOnlyAfter  The result before a run that only uploads.
     */
    private function finish(?string $error, bool $copyMade, ?BackupResultData $uploadOnlyAfter = null): BackupResultData
    {
        $local = $this->localDestination();
        $uploadError = $this->uploadWaitingCopies($local);
        $pending = $this->waitingCopies($local);

        $this->cleanUp($local, $pending, $uploadError === null);

        $error ??= $uploadError;
        $uploaded = $error === null && $pending === [];
        $earlierFailure = $uploaded && ! $copyMade ? $uploadOnlyAfter : null;

        $result = new BackupResultData(
            status: $uploaded && $copyMade ? BackupStatus::Success : BackupStatus::Failed,
            at: $earlierFailure->at ?? CarbonImmutable::now(),
            pendingUpload: $pending !== [],
            error: $earlierFailure->error ?? $error,
            copyMade: $copyMade,
        );

        $row = $this->status->put(self::STATUS_KEY, [
            'status' => $result->status->value,
            'at' => $result->at->utc()->toIso8601ZuluString(),
            'pending_upload' => $result->pendingUpload,
            'copy_made' => $result->copyMade,
            'error' => $result->error,
        ]);

        $this->broadcastAfterCommit(new BackupStatusChanged($row->id));

        return $result;
    }

    /**
     * Returns the error message when an upload failed.
     */
    private function uploadWaitingCopies(BackupDestination $local): ?string
    {
        try {
            $upload = $this->uploadDestination();

            if (! $upload->isReachable()) {
                throw $upload->connectionError() ?? new Exception('Google Drive cannot be reached.');
            }

            foreach ($this->missingOn($upload, $local) as $backup) {
                $upload->write($local->disk()->path($backup->path()));
            }

            return null;
        } catch (Throwable $exception) {
            $this->events->dispatch(new BackupHasFailed(
                exception: $this->asException($exception),
                diskName: $this->uploadDiskName(),
                backupName: $local->backupName(),
            ));

            return $exception->getMessage();
        }
    }

    /**
     * Local copies that are not on Google Drive (all of them when it cannot
     * be reached).
     *
     * @return list<string>
     */
    private function waitingCopies(BackupDestination $local): array
    {
        try {
            $upload = $this->uploadDestination();

            $missing = $upload->isReachable()
                ? $this->missingOn($upload, $local)
                : $local->backups()->all();
        } catch (Throwable) {
            $missing = $local->backups()->all();
        }

        return array_values(array_map(fn (Backup $backup): string => $backup->path(), $missing));
    }

    /**
     * @return array<int, Backup>
     */
    private function missingOn(BackupDestination $upload, BackupDestination $local): array
    {
        $uploaded = array_map(fn (Backup $backup): string => basename($backup->path()), $upload->backups()->all());

        return $local->fresh()->backups()
            ->reject(fn (Backup $backup): bool => in_array(basename($backup->path()), $uploaded, true))
            ->all();
    }

    /**
     * Keeps the last 30 days in both places; local copies still waiting are
     * kept until uploaded. Google Drive is cleaned only when it was reached.
     * A cleanup error is reported but doesn't fail the backup.
     *
     * @param  list<string>  $pending
     */
    private function cleanUp(BackupDestination $local, array $pending, bool $uploadReached): void
    {
        $destinations = collect([$local->fresh()]);

        if ($uploadReached) {
            $destinations->push($this->uploadDestination());
        }

        foreach ($destinations as $destination) {
            try {
                (new CleanupJob(collect([$destination]), new KeepRecentBackups($this->backupConfig, $pending)))->run();
            } catch (Throwable $exception) {
                report($exception);
            }
        }
    }

    private function localDestination(): BackupDestination
    {
        return BackupDestination::create($this->backupConfig->backup->destination->disks[0], $this->backupConfig->backup->name);
    }

    private function uploadDestination(): BackupDestination
    {
        return BackupDestination::create($this->uploadDiskName(), $this->backupConfig->backup->name);
    }

    private function uploadDiskName(): string
    {
        return $this->config->string('backup.studio.upload_disk');
    }

    private function retryAfterMinutes(): int
    {
        return $this->config->integer('backup.studio.retry_after_minutes');
    }

    private function asException(Throwable $throwable): Exception
    {
        return $throwable instanceof Exception ? $throwable : new Exception($throwable->getMessage(), 0, $throwable);
    }
}
