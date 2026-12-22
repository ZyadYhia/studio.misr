<?php

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

it('stores time in UTC and shows it in Cairo time', function () {
    expect(config('app.timezone'))->toBe('UTC')
        ->and(config('app.display_timezone'))->toBe('Africa/Cairo');
});

it('uses Arabic as the default and fallback locale', function () {
    expect(config('app.locale'))->toBe('ar')
        ->and(config('app.fallback_locale'))->toBe('ar')
        ->and(config('app.supported_locales'))->toBe(['ar', 'en']);
});

it('keeps sessions in the database', function () {
    // phpunit.xml switches tests to the array driver, so check the app's own environment template.
    expect(file_get_contents(base_path('.env.example')))->toContain("\nSESSION_DRIVER=database\n")
        ->and(Schema::hasTable('sessions'))->toBeTrue();
});

it('opens the SQLite file with foreign keys, WAL and a busy timeout', function () {
    $file = tempnam(sys_get_temp_dir(), 'sqlite-config-test');

    config(['database.connections.sqlite_file_check' => array_merge(
        config()->array('database.connections.sqlite'),
        ['database' => $file],
    )]);

    $connection = DB::connection('sqlite_file_check');

    try {
        expect($connection->scalar('PRAGMA foreign_keys'))->toBe(1)
            ->and($connection->scalar('PRAGMA journal_mode'))->toBe('wal')
            ->and($connection->scalar('PRAGMA busy_timeout'))->toBeGreaterThan(0);
    } finally {
        DB::purge('sqlite_file_check');
        @unlink($file);
        @unlink($file.'-wal');
        @unlink($file.'-shm');
    }
});

it('lets a save that reads first finish while another device tries to save (TDR-006)', function () {
    $file = tempnam(sys_get_temp_dir(), 'sqlite-lock-test');
    $settings = array_merge(config()->array('database.connections.sqlite'), ['database' => $file]);

    config([
        'database.connections.sqlite_first' => $settings,
        // Doesn't wait, so the test doesn't either.
        'database.connections.sqlite_second' => array_merge($settings, ['busy_timeout' => 0]),
    ]);

    $first = DB::connection('sqlite_first');
    $second = DB::connection('sqlite_second');

    try {
        $first->statement('create table notes (body text)');
        $first->table('notes')->insert(['body' => 'old']);

        $first->transaction(function () use ($first, $second): void {
            expect($first->table('notes')->value('body'))->toBe('old');

            // The second device has to wait for its turn…
            expect(fn () => $second->table('notes')->update(['body' => 'second']))
                ->toThrow(QueryException::class, 'database is locked');

            // …so the first one's save isn't refused.
            $first->table('notes')->update(['body' => 'first']);
        });

        expect($second->table('notes')->value('body'))->toBe('first');
    } finally {
        DB::purge('sqlite_first');
        DB::purge('sqlite_second');
        @unlink($file);
        @unlink($file.'-wal');
        @unlink($file.'-shm');
    }
});
