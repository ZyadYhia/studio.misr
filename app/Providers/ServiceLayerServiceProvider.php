<?php

namespace App\Providers;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Contracts\Repositories\PhotoNumberPrefixRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Repositories\ActivityLogRepository;
use App\Repositories\PhotoNumberPrefixRepository;
use App\Services\ActivityLogService;
use App\Services\PhotoNumberPrefixService;
use Illuminate\Support\ServiceProvider;

/**
 * Binds every service and repository contract to its implementation
 * (architecture.md §6). Every new contract is added here.
 */
class ServiceLayerServiceProvider extends ServiceProvider
{
    /**
     * @var array<class-string, class-string>
     */
    public array $bindings = [
        // Services
        ActivityLogServiceContract::class => ActivityLogService::class,
        PhotoNumberPrefixServiceContract::class => PhotoNumberPrefixService::class,

        // Repositories
        ActivityLogRepositoryContract::class => ActivityLogRepository::class,
        PhotoNumberPrefixRepositoryContract::class => PhotoNumberPrefixRepository::class,
    ];
}
