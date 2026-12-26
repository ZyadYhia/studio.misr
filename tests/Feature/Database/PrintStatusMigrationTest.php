<?php

use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PrintEvent;
use App\Models\User;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Schema;

/*
 * The print status moves from the entry to each of its photos (T-036, PRD 02 D2-53).
 */

/**
 * Runs the migration's `up` or `down` on the test database.
 */
function runPrintStatusMigration(string $direction): void
{
    $migration = require database_path('migrations/2026_12_26_100000_move_print_status_to_photo_numbers.php');
    assert($migration instanceof Migration && method_exists($migration, $direction));

    $migration->{$direction}();
}

/**
 * The print statuses in a table, by id.
 *
 * @return array<int|string, mixed>
 */
function printStatuses(string $table): array
{
    return DB::table($table)->orderBy('id')->pluck('print_status', 'id')->all();
}

/**
 * The columns, foreign keys and indexes of the three tables the migration changes.
 *
 * @return array<string, mixed>
 */
function printStatusTables(): array
{
    return collect(['entries', 'photo_numbers', 'print_events'])
        ->mapWithKeys(fn (string $table) => [$table => [
            'columns' => Schema::getColumns($table),
            'foreign keys' => Schema::getForeignKeys($table),
            'indexes' => Schema::getIndexes($table),
        ]])
        ->all();
}

it('gives the status of a printed entry to all its photo numbers, and only to them', function () {
    $printed = Entry::factory()->create(['photos_expected' => 2]);
    $notPrinted = Entry::factory()->create();
    $printedPhotos = PhotoNumber::factory()->count(2)->for($printed)->create();
    $notPrintedPhoto = PhotoNumber::factory()->for($notPrinted)->create();

    runPrintStatusMigration('down');
    DB::table('entries')->where('id', $printed->id)->update(['print_status' => 'printed']);
    runPrintStatusMigration('up');

    expect(printStatuses('photo_numbers'))->toBe([
        $printedPhotos[0]->id => 'printed',
        $printedPhotos[1]->id => 'printed',
        $notPrintedPhoto->id => 'not_printed',
    ]);
});

it('marks an entry printed on the way down only when it has all its photo numbers and all are printed', function () {
    $allPrinted = Entry::factory()->create(['photos_expected' => 2]);
    PhotoNumber::factory()->count(2)->printed()->for($allPrinted)->create();

    $partlyPrinted = Entry::factory()->create(['photos_expected' => 2]);
    PhotoNumber::factory()->printed()->for($partlyPrinted)->create();
    PhotoNumber::factory()->for($partlyPrinted)->create();

    $missingPhotoNumber = Entry::factory()->create(['photos_expected' => 2]);
    PhotoNumber::factory()->printed()->for($missingPhotoNumber)->create();

    $extraPhotoNotPrinted = Entry::factory()->create();
    PhotoNumber::factory()->printed()->for($extraPhotoNotPrinted)->create();
    PhotoNumber::factory()->for($extraPhotoNotPrinted)->create();

    $withoutPhotoNumbers = Entry::factory()->create();

    runPrintStatusMigration('down');

    expect(printStatuses('entries'))->toBe([
        $allPrinted->id => 'printed',
        $partlyPrinted->id => 'not_printed',
        $missingPhotoNumber->id => 'not_printed',
        $extraPhotoNotPrinted->id => 'not_printed',
        $withoutPhotoNumbers->id => 'not_printed',
    ]);
});

it('keeps the tables, the rows and the status when it goes down and up again', function () {
    PhotoNumber::factory()->count(2)->printed()
        ->for(Entry::factory()->state(['photos_expected' => 2]))
        ->create();
    PhotoNumber::factory()->create();
    $entries = DB::table('entries')->orderBy('id')->get()->toArray();
    $photoNumbers = DB::table('photo_numbers')->orderBy('id')->get()->toArray();
    $tables = printStatusTables();

    runPrintStatusMigration('down');

    expect(Schema::hasColumn('entries', 'print_status'))->toBeTrue()
        ->and(Schema::hasColumn('photo_numbers', 'print_status'))->toBeFalse()
        ->and(Schema::hasColumn('print_events', 'entry_id'))->toBeTrue()
        ->and(Schema::hasColumn('print_events', 'photo_number_id'))->toBeFalse();

    runPrintStatusMigration('up');

    expect(printStatusTables())->toEqual($tables)
        ->and(DB::table('entries')->orderBy('id')->get()->toArray())->toEqual($entries)
        ->and(DB::table('photo_numbers')->orderBy('id')->get()->toArray())->toEqual($photoNumbers);
});

it('changes nothing when it fails halfway, and can be run again', function (string $direction) {
    $photoNumber = PhotoNumber::factory()->printed()->create();

    if ($direction === 'up') {
        runPrintStatusMigration('down');
    }

    $statusTable = $direction === 'up' ? 'entries' : 'photo_numbers';
    $statuses = printStatuses($statusTable);
    $tables = printStatusTables();
    DB::listen(function (QueryExecuted $query): void {
        if (str_contains($query->sql, 'drop table "print_events"')) {
            throw new RuntimeException('Failed halfway.');
        }
    });

    expect(fn () => runPrintStatusMigration($direction))->toThrow(RuntimeException::class, 'Failed halfway.')
        ->and(printStatusTables())->toEqual($tables)
        ->and(printStatuses($statusTable))->toBe($statuses);

    Event::forget(QueryExecuted::class);
    runPrintStatusMigration($direction);

    expect(printStatuses($direction === 'up' ? 'photo_numbers' : 'entries'))
        ->toBe([($direction === 'up' ? $photoNumber->id : $photoNumber->entry_id) => 'printed']);
})->with(['up', 'down']);

it('stops going up, with nothing changed, when there are print events', function () {
    $photoNumber = PhotoNumber::factory()->printed()->create();
    $user = User::factory()->create();
    runPrintStatusMigration('down');
    DB::table('print_events')->insert([
        'entry_id' => $photoNumber->entry_id,
        'user_id' => $user->id,
        'action' => 'printed',
        'created_at' => now(),
    ]);
    $tables = printStatusTables();
    $events = DB::table('print_events')->get()->toArray();

    expect(fn () => runPrintStatusMigration('up'))->toThrow(RuntimeException::class, 'The print_events table has rows')
        ->and(printStatusTables())->toEqual($tables)
        ->and(printStatuses('entries'))->toBe([$photoNumber->entry_id => 'printed'])
        ->and(DB::table('print_events')->get()->toArray())->toEqual($events);
});

it('stops going down, with nothing changed, when there are print events', function () {
    $photoNumber = PhotoNumber::factory()->printed()->create();
    PrintEvent::factory()->for($photoNumber)->create();
    $tables = printStatusTables();
    $events = DB::table('print_events')->get()->toArray();

    expect(fn () => runPrintStatusMigration('down'))->toThrow(RuntimeException::class, 'The print_events table has rows')
        ->and(printStatusTables())->toEqual($tables)
        ->and(printStatuses('photo_numbers'))->toBe([$photoNumber->id => 'printed'])
        ->and(DB::table('print_events')->get()->toArray())->toEqual($events);
});
