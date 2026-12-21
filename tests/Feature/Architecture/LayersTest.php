<?php

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Providers\ServiceLayerServiceProvider;
use App\Repositories\ActivityLogRepository;
use App\Services\ActivityHistoryService;
use App\Services\ActivityLogService;

/*
 * The layer rules from architecture.md §6, checked on every run.
 */

it('controllers never touch models, repositories or the database', function () {
    expect('App\Http\Controllers')
        ->not->toUse(['App\Models', 'App\Repositories', 'App\Contracts\Repositories', 'Illuminate\Support\Facades\DB']);
});

it('controllers depend on service contracts, not services', function () {
    expect('App\Http\Controllers')
        ->not->toUse('App\Services');
});

it('services work through repository contracts, not repositories or queries', function () {
    expect('App\Services')
        ->not->toUse(['App\Repositories', 'Illuminate\Database\Eloquent\Builder', 'Illuminate\Database\Query\Builder']);
});

it('services never check permissions', function () {
    expect('App\Services')
        ->not->toUse(['Illuminate\Support\Facades\Gate', 'App\Policies', 'App\Enums\Permission']);
});

it('services and repositories are named for their layer', function () {
    expect('App\Services')
        ->classes()
        ->toHaveSuffix('Service')
        ->and('App\Repositories')
        ->classes()
        ->toHaveSuffix('Repository');
});

it('gives every service and repository its own contract', function (string $layer) {
    $classes = collect(glob(app_path("{$layer}/*.php")) ?: [])
        ->map(fn (string $path) => "App\\{$layer}\\".basename($path, '.php'));

    expect($classes)->not->toBeEmpty();

    foreach ($classes as $class) {
        $contract = "App\\Contracts\\{$layer}\\".class_basename($class).'Contract';

        expect(class_implements($class))->toHaveKey($contract);
    }
})->with(['Services', 'Repositories']);

it('contracts are interfaces', function () {
    expect('App\Contracts')
        ->toBeInterfaces()
        ->toHaveSuffix('Contract');
});

it('output DTOs are laravel-data objects', function () {
    expect('App\DataTransferObjects')
        ->classes()
        ->toExtend('Spatie\LaravelData\Data');
});

// ActivityLogService writes the rows, ActivityHistoryService reads them for
// the history screen (architecture.md §5, T-016).
it('only the activity log and history services use the activity log storage', function () {
    expect(ActivityLogRepositoryContract::class)
        ->toOnlyBeUsedIn([ActivityLogService::class, ActivityHistoryService::class, ActivityLogRepository::class, ServiceLayerServiceProvider::class]);
});

it('only the activity log repository writes activity rows', function () {
    expect('activity')
        ->toOnlyBeUsedIn(ActivityLogRepository::class);
});

it('binds every contract to an implementation of it', function () {
    $bindings = (new ServiceLayerServiceProvider(app()))->bindings;
    $contracts = collect(glob(app_path('Contracts/*/*.php')) ?: [])
        ->map(fn (string $path) => 'App\\Contracts\\'.basename(dirname($path)).'\\'.basename($path, '.php'));

    expect(array_keys($bindings))->toEqualCanonicalizing($contracts->all());

    foreach ($contracts as $contract) {
        expect(app($contract) instanceof $contract)->toBeTrue($contract);
    }
});
