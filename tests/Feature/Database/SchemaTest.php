<?php

use Illuminate\Support\Facades\Schema;

/*
 * The database must match docs/engineering/schema.md exactly (T-003).
 */

it('builds every project table with exactly the columns in schema.md', function (string $table, array $columns) {
    expect(Schema::getColumnListing($table))->toEqualCanonicalizing($columns);
})->with([
    'users' => ['users', [
        'id', 'name', 'username', 'pin', 'password', 'locale', 'theme', 'is_active',
        'failed_login_attempts', 'locked_until', 'created_at', 'updated_at',
    ]],
    'entries' => ['entries', [
        'id', 'mobile', 'name', 'extra_1', 'extra_2', 'photos_expected',
        'created_by', 'version', 'created_at', 'updated_at',
    ]],
    'photo_numbers' => ['photo_numbers', [
        'id', 'entry_id', 'prefix', 'number', 'full_number', 'assigned_by', 'print_status',
        'created_at', 'updated_at',
    ]],
    'photo_number_prefixes' => ['photo_number_prefixes', [
        'id', 'value', 'is_default', 'created_at', 'updated_at',
    ]],
    'print_events' => ['print_events', ['id', 'photo_number_id', 'user_id', 'action', 'created_at']],
    'system_status' => ['system_status', ['id', 'key', 'value', 'updated_at']],
]);

it('has the package and Laravel tables schema.md lists', function (string $table) {
    expect(Schema::hasTable($table))->toBeTrue();
})->with([
    'roles', 'permissions', 'model_has_roles', 'model_has_permissions', 'role_has_permissions',
    'activity_log', 'sessions', 'cache', 'cache_locks', 'jobs', 'failed_jobs',
]);

it('has no tables beyond schema.md', function () {
    $tables = collect(Schema::getTableListing(schemaQualified: false))
        ->reject(fn (string $table) => $table === 'migrations')
        ->values()
        ->all();

    expect($tables)->toEqualCanonicalizing([
        'users', 'entries', 'photo_numbers', 'photo_number_prefixes', 'print_events', 'system_status',
        'roles', 'permissions', 'model_has_roles', 'model_has_permissions', 'role_has_permissions',
        'activity_log', 'sessions', 'cache', 'cache_locks', 'jobs', 'job_batches', 'failed_jobs',
    ]);
});

it('makes every project foreign key RESTRICT on delete', function (string $table, string $column, string $references) {
    $foreignKey = collect(Schema::getForeignKeys($table))
        ->sole(fn (array $key) => $key['columns'] === [$column]);

    expect($foreignKey['foreign_table'])->toBe($references)
        ->and(strtolower($foreignKey['on_delete'] ?? ''))->toBe('restrict');
})->with([
    'entries.created_by' => ['entries', 'created_by', 'users'],
    'photo_numbers.entry_id' => ['photo_numbers', 'entry_id', 'entries'],
    'photo_numbers.assigned_by' => ['photo_numbers', 'assigned_by', 'users'],
    'print_events.photo_number_id' => ['print_events', 'photo_number_id', 'photo_numbers'],
    'print_events.user_id' => ['print_events', 'user_id', 'users'],
    'sessions.user_id' => ['sessions', 'user_id', 'users'],
]);

it('indexes photo numbers by entry and by number', function () {
    $indexed = collect(Schema::getIndexes('photo_numbers'))->pluck('columns')->all();

    expect($indexed)->toContain(['entry_id'])->toContain(['number']);
});

it('has no soft deletes on entries', function () {
    expect(Schema::hasColumn('entries', 'deleted_at'))->toBeFalse();
});
