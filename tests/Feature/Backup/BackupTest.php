<?php

use App\Contracts\Repositories\DatabaseSnapshotRepositoryContract;
use App\Contracts\Services\BackupServiceContract;
use App\Enums\BackupStatus;
use App\Events\BackupStatusChanged;
use App\Models\SystemStatus;
use App\Repositories\DatabaseSnapshotRepository;
use Carbon\CarbonImmutable;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event as Events;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\PendingCommand;
use Spatie\Activitylog\Models\Activity;
use Spatie\Backup\Config\Config;

use function Pest\Laravel\artisan;
use function Pest\Laravel\travelTo;

/*
 * Daily backups (T-018, TDR-016). The database copied is a separate SQLite
 * file in WAL mode, because the test database runs inside a transaction,
 * where VACUUM INTO cannot run. Both disks are fakes; no real Google Drive.
 */

function workDir(): string
{
    return storage_path('framework/testing/backup');
}

beforeEach(function () {
    File::deleteDirectory(workDir());
    File::ensureDirectoryExists(workDir());

    config()->set('database.connections.backup_source', [
        'driver' => 'sqlite',
        'database' => workDir().'/source.sqlite',
        'prefix' => '',
        'foreign_key_constraints' => true,
    ]);
    touch(workDir().'/source.sqlite');

    $source = DB::connection('backup_source');
    $source->statement('PRAGMA journal_mode = WAL');
    $source->statement('PRAGMA wal_autocheckpoint = 0');
    $source->statement('CREATE TABLE captions (id INTEGER PRIMARY KEY, name TEXT)');
    $source->table('captions')->insert(['name' => 'أحمد محمد']);

    app()->instance(DatabaseSnapshotRepositoryContract::class, new DatabaseSnapshotRepository($source));

    config()->set('backup.studio.snapshot_path', workDir().'/snapshot/database.sqlite');
    config()->set('backup.backup.source.files.include', [workDir().'/snapshot']);
    config()->set('backup.backup.source.files.relative_path', workDir().'/snapshot');
    config()->set('backup.backup.temporary_directory', workDir().'/temp');
    config()->set('backup.backup.name', 'studio-misr');
    Config::rebind();

    Storage::fake('backups');
    Storage::fake('google');
});

afterEach(function () {
    DB::purge('backup_source');
    File::deleteDirectory(workDir());
});

function cairo(string $time): CarbonImmutable
{
    return CarbonImmutable::parse($time, 'Africa/Cairo');
}

function backups(): BackupServiceContract
{
    return app(BackupServiceContract::class);
}

/**
 * A Google Drive that cannot be reached (e.g. no internet).
 */
function backupCommand(string $options = ''): PendingCommand
{
    $command = artisan(trim('backup:database '.$options));

    if (! $command instanceof PendingCommand) {
        throw new LogicException('The console output must be mocked.');
    }

    return $command;
}

function googleIsOffline(): void
{
    $offline = Mockery::mock(Filesystem::class);
    $offline->shouldReceive('files', 'allFiles')->andThrow(new RuntimeException('Could not resolve host: www.googleapis.com'));

    Storage::set('google', $offline);
}

/**
 * @return array<string, mixed>
 */
function lastBackup(): array
{
    return SystemStatus::query()->where('key', 'last_backup')->sole()->value;
}

it('copies the database with VACUUM INTO, including rows still in the WAL file', function () {
    expect(filesize(workDir().'/source.sqlite-wal'))->toBeGreaterThan(0);

    backups()->backUp();

    $zipPath = Storage::disk('backups')->allFiles('studio-misr')[0];
    $zip = new ZipArchive;
    $zip->open(Storage::disk('backups')->path($zipPath));

    expect($zip->numFiles)->toBe(1)
        ->and($zip->getNameIndex(0))->toBe('database.sqlite');

    $zip->extractTo(workDir().'/restored');
    $zip->close();

    $restored = new PDO('sqlite:'.workDir().'/restored/database.sqlite');
    $restored->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $value = fn (string $sql): mixed => ($statement = $restored->query($sql)) === false ? null : $statement->fetchColumn();

    expect($value('SELECT name FROM captions'))->toBe('أحمد محمد')
        ->and($value('PRAGMA integrity_check'))->toBe('ok')
        ->and(File::exists(workDir().'/snapshot/database.sqlite'))->toBeFalse();
});

it('uploads the copy to Google Drive and records a success', function () {
    travelTo(cairo('2026-12-16 14:00'));

    $result = backups()->backUp();

    expect($result->status)->toBe(BackupStatus::Success)
        ->and(Storage::disk('google')->allFiles('studio-misr'))->toBe(Storage::disk('backups')->allFiles('studio-misr'))
        ->and(Storage::disk('google')->allFiles('studio-misr'))->toHaveCount(1)
        ->and(lastBackup())->toBe([
            'status' => 'success',
            'at' => '2026-12-16T12:00:00Z',
            'pending_upload' => false,
            'copy_made' => true,
            'error' => null,
        ])
        ->and(Activity::query()->count())->toBe(0);
});

it('keeps the local copy when the upload fails, records it and logs backup.upload_failed', function () {
    travelTo(cairo('2026-12-16 14:00'));
    googleIsOffline();

    $result = backups()->backUp();

    expect($result->status)->toBe(BackupStatus::Failed)
        ->and(Storage::disk('backups')->allFiles('studio-misr'))->toHaveCount(1)
        ->and(lastBackup())->toMatchArray([
            'status' => 'failed',
            'at' => '2026-12-16T12:00:00Z',
            'pending_upload' => true,
            'copy_made' => true,
        ])
        ->and(lastBackup()['error'])->toContain('Could not resolve host');

    $activity = Activity::query()->sole();

    expect($activity->event)->toBe('backup.upload_failed')
        ->and($activity->causer)->toBeNull()
        ->and($activity->attribute_changes?->get('attributes'))->toMatchArray(['error' => 'Could not resolve host: www.googleapis.com']);
});

it('uploads a waiting copy on the next run, so no day is lost', function () {
    travelTo(cairo('2026-12-16 14:00'));
    googleIsOffline();
    backups()->backUp();

    Storage::fake('google');
    travelTo(cairo('2026-12-17 14:00'));
    $result = backups()->backUp();

    expect($result->status)->toBe(BackupStatus::Success)
        ->and($result->pendingUpload)->toBeFalse()
        ->and(Storage::disk('google')->allFiles('studio-misr'))->toHaveCount(2)
        ->and(Storage::disk('google')->allFiles('studio-misr'))->toBe(Storage::disk('backups')->allFiles('studio-misr'));
});

it('records backup.failed when the copy itself cannot be made', function () {
    travelTo(cairo('2026-12-16 14:00'));
    app()->instance(DatabaseSnapshotRepositoryContract::class, new class implements DatabaseSnapshotRepositoryContract
    {
        public function snapshotTo(string $path): void
        {
            throw new RuntimeException('disk I/O error');
        }
    });

    $result = backups()->backUp();

    expect($result->status)->toBe(BackupStatus::Failed)
        ->and($result->error)->toBe('disk I/O error')
        ->and(Storage::disk('backups')->allFiles())->toBe([])
        ->and(lastBackup())->toMatchArray(['status' => 'failed', 'pending_upload' => false, 'copy_made' => false, 'error' => 'disk I/O error'])
        ->and(Activity::query()->sole()->event)->toBe('backup.failed');
});

it('records that the copy failed even when an older copy still waits to be uploaded (T-026)', function () {
    travelTo(cairo('2026-12-16 14:00'));
    googleIsOffline();
    backups()->backUp();

    travelTo(cairo('2026-12-17 14:00'));
    app()->instance(DatabaseSnapshotRepositoryContract::class, new class implements DatabaseSnapshotRepositoryContract
    {
        public function snapshotTo(string $path): void
        {
            throw new RuntimeException('disk I/O error');
        }
    });
    backups()->backUp();

    expect(lastBackup())->toMatchArray(['status' => 'failed', 'pending_upload' => true, 'copy_made' => false]);
});

it('keeps a failed copy failed after a run that only uploads older copies (TDR-016, T-026)', function (bool $online) {
    travelTo(cairo('2026-12-16 14:00'));
    googleIsOffline();
    backups()->backUp();

    travelTo(cairo('2026-12-17 14:00'));
    app()->instance(DatabaseSnapshotRepositoryContract::class, new class implements DatabaseSnapshotRepositoryContract
    {
        public function snapshotTo(string $path): void
        {
            throw new RuntimeException('disk I/O error');
        }
    });
    backups()->backUp();

    if ($online) {
        Storage::fake('google');
    }

    travelTo(cairo('2026-12-18 13:30'));
    backups()->backUpIfDue();

    // The upload worked: the failed copy's own time and error stay. It failed
    // too: this run's are stored, so it is tried again after an hour.
    expect(lastBackup())->toMatchArray([
        'status' => 'failed',
        'at' => $online ? '2026-12-17T12:00:00Z' : '2026-12-18T11:30:00Z',
        'pending_upload' => ! $online,
        'copy_made' => false,
    ])
        ->and(lastBackup()['error'])->toContain($online ? 'disk I/O error' : 'Could not resolve host')
        ->and(backups()->notice()?->uploadWaiting)->toBeFalse()
        ->and(backups()->backUpIfDue())->toBeNull();

    // A new copy, made and uploaded, clears it: at 14:00 when the upload
    // worked, otherwise with the hourly retry.
    Storage::fake('google');
    app()->instance(DatabaseSnapshotRepositoryContract::class, new DatabaseSnapshotRepository(DB::connection('backup_source')));
    travelTo(cairo($online ? '2026-12-18 14:00' : '2026-12-18 14:30'));
    backups()->backUpIfDue();

    expect(lastBackup())->toMatchArray(['status' => 'success', 'pending_upload' => false, 'copy_made' => true, 'error' => null])
        ->and(backups()->notice())->toBeNull();
})->with(['the upload works' => [true], 'still offline' => [false]]);

it('broadcasts every saved result on the backup-status channel, success too (TDR-018, T-026)', function () {
    Events::fake([BackupStatusChanged::class]);
    travelTo(cairo('2026-12-16 14:00'));
    googleIsOffline();
    backups()->backUp();

    Storage::fake('google');
    travelTo(cairo('2026-12-16 15:00'));
    backups()->backUpIfDue();

    $id = SystemStatus::query()->where('key', 'last_backup')->sole()->id;

    Events::assertDispatchedTimes(BackupStatusChanged::class, 2);
    Events::assertDispatched(
        BackupStatusChanged::class,
        fn (BackupStatusChanged $event): bool => $event->broadcastAs() === 'backup.status_changed'
            && $event->broadcastOn()->name === 'private-backup-status'
            && $event->broadcastWith() === ['ids' => [$id]],
    );
    expect(lastBackup()['status'])->toBe('success');
});

it('keeps only the last 30 days on Google Drive and locally', function () {
    foreach (['2026-11-10', '2026-11-15', '2026-11-17', '2026-12-01'] as $day) {
        travelTo(cairo($day.' 14:00'));
        backups()->backUp();
    }

    travelTo(cairo('2026-12-16 14:00'));
    backups()->backUp();

    $names = fn (string $disk) => array_map('basename', Storage::disk($disk)->allFiles('studio-misr'));

    expect($names('google'))->toBe(['2026-11-17-12-00-00.zip', '2026-12-01-12-00-00.zip', '2026-12-16-12-00-00.zip'])
        ->and($names('backups'))->toBe($names('google'));
});

it('never deletes a local copy that was not uploaded yet', function () {
    travelTo(cairo('2026-11-01 14:00'));
    backups()->backUp();
    googleIsOffline();

    travelTo(cairo('2026-11-02 14:00'));
    backups()->backUp();

    // Still offline: Google Drive can't say what it holds, so no old local copy is removed.
    travelTo(cairo('2026-12-16 14:00'));
    backups()->backUp();

    $names = fn (string $disk) => array_map('basename', Storage::disk($disk)->allFiles('studio-misr'));

    expect($names('backups'))->toBe(['2026-11-01-12-00-00.zip', '2026-11-02-12-00-00.zip', '2026-12-16-12-00-00.zip']);

    // Back online: the waiting copies are uploaded, then the 30-day rule applies everywhere.
    Storage::fake('google');
    travelTo(cairo('2026-12-17 14:00'));
    backups()->backUp();

    expect($names('backups'))->toBe(['2026-12-16-12-00-00.zip', '2026-12-17-12-00-00.zip'])
        ->and($names('google'))->toBe($names('backups'));
});

describe('the schedule', function () {
    it('runs backup:database --scheduled every minute', function () {
        $event = collect(app(Schedule::class)->events())
            ->first(fn (Event $event) => str_contains((string) $event->command, 'backup:database --scheduled'));

        expect($event)->not->toBeNull()
            ->and($event?->expression)->toBe('* * * * *');
    });

    it('does nothing before 14:00 Cairo time', function () {
        travelTo(cairo('2026-12-16 13:59'));

        expect(backups()->backUpIfDue())->toBeNull()
            ->and(Storage::disk('backups')->allFiles())->toBe([]);
    });

    it('backs up at 14:00 Cairo time, only once that day', function () {
        travelTo(cairo('2026-12-16 14:00'));
        expect(backups()->backUpIfDue()?->status)->toBe(BackupStatus::Success);

        foreach (['14:01', '18:30', '23:59'] as $time) {
            travelTo(cairo('2026-12-16 '.$time));
            expect(backups()->backUpIfDue())->toBeNull();
        }

        expect(Storage::disk('backups')->allFiles('studio-misr'))->toHaveCount(1);
    });

    it('catches up when the PC was off at 14:00, once', function () {
        travelTo(cairo('2026-12-16 09:00'));
        backups()->backUp(); // e.g. before an update, in the morning

        travelTo(cairo('2026-12-16 19:45'));
        expect(backups()->backUpIfDue()?->status)->toBe(BackupStatus::Success);

        travelTo(cairo('2026-12-16 19:46'));
        expect(backups()->backUpIfDue())->toBeNull()
            ->and(Storage::disk('backups')->allFiles('studio-misr'))->toHaveCount(2);
    });

    it('retries a failed upload every hour, at any time of day, without a new copy', function () {
        travelTo(cairo('2026-12-16 14:00'));
        googleIsOffline();
        backups()->backUpIfDue();

        travelTo(cairo('2026-12-16 14:59'));
        expect(backups()->backUpIfDue())->toBeNull();

        travelTo(cairo('2026-12-16 15:00'));
        expect(backups()->backUpIfDue()?->status)->toBe(BackupStatus::Failed)
            ->and(Activity::query()->where('event', 'backup.upload_failed')->count())->toBe(2);

        Storage::fake('google');
        travelTo(cairo('2026-12-17 01:00'));
        $result = backups()->backUpIfDue();

        expect($result?->status)->toBe(BackupStatus::Success)
            ->and(Storage::disk('backups')->allFiles('studio-misr'))->toHaveCount(1)
            ->and(Storage::disk('google')->allFiles('studio-misr'))->toHaveCount(1);
    });

    it('retries a failed backup an hour later', function () {
        travelTo(cairo('2026-12-16 14:00'));
        $working = app(DatabaseSnapshotRepositoryContract::class);
        app()->instance(DatabaseSnapshotRepositoryContract::class, new class implements DatabaseSnapshotRepositoryContract
        {
            public function snapshotTo(string $path): void
            {
                throw new RuntimeException('disk I/O error');
            }
        });
        expect(backups()->backUpIfDue()?->status)->toBe(BackupStatus::Failed);

        app()->instance(DatabaseSnapshotRepositoryContract::class, $working);
        travelTo(cairo('2026-12-16 14:30'));
        expect(backups()->backUpIfDue())->toBeNull();

        travelTo(cairo('2026-12-16 15:00'));
        expect(backups()->backUpIfDue()?->status)->toBe(BackupStatus::Success);
    });
});

describe('the backup:database command', function () {
    it('backs up now and exits with success', function () {
        backupCommand()->assertSuccessful();

        expect(Storage::disk('google')->allFiles('studio-misr'))->toHaveCount(1);
    });

    it('exits with failure when the upload failed', function () {
        googleIsOffline();

        backupCommand()->assertFailed();
    });

    it('does nothing with --scheduled when no backup is due', function () {
        travelTo(cairo('2026-12-16 10:00'));

        backupCommand('--scheduled')->assertSuccessful()->expectsOutputToContain('No backup is due.');
        expect(Storage::disk('backups')->allFiles())->toBe([]);
    });
});

it('keeps the Google credentials out of git', function () {
    $example = File::get(base_path('.env.example'));

    expect($example)->toContain("GOOGLE_DRIVE_CLIENT_ID=\n")
        ->and($example)->toContain("GOOGLE_DRIVE_CLIENT_SECRET=\n")
        ->and($example)->toContain("GOOGLE_DRIVE_REFRESH_TOKEN=\n")
        ->and(array_map('trim', file(base_path('.gitignore')) ?: []))->toContain('.env');
});
