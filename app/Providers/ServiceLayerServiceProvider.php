<?php

namespace App\Providers;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Contracts\Repositories\DatabaseSnapshotRepositoryContract;
use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\PermissionRepositoryContract;
use App\Contracts\Repositories\PhotoNumberPrefixRepositoryContract;
use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Contracts\Repositories\RoleRepositoryContract;
use App\Contracts\Repositories\SystemStatusRepositoryContract;
use App\Contracts\Repositories\UserRepositoryContract;
use App\Contracts\Services\AccountServiceContract;
use App\Contracts\Services\ActivityHistoryServiceContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\AuthenticationServiceContract;
use App\Contracts\Services\BackupServiceContract;
use App\Contracts\Services\EntrySearchServiceContract;
use App\Contracts\Services\EntryServiceContract;
use App\Contracts\Services\OwnAccountServiceContract;
use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use App\Contracts\Services\PrintReportServiceContract;
use App\Contracts\Services\PrintStatusServiceContract;
use App\Contracts\Services\RoleServiceContract;
use App\Contracts\Services\UserPreferenceServiceContract;
use App\Repositories\ActivityLogRepository;
use App\Repositories\DatabaseSnapshotRepository;
use App\Repositories\EntryRepository;
use App\Repositories\PermissionRepository;
use App\Repositories\PhotoNumberPrefixRepository;
use App\Repositories\PhotoNumberRepository;
use App\Repositories\PrintEventRepository;
use App\Repositories\RoleRepository;
use App\Repositories\SystemStatusRepository;
use App\Repositories\UserRepository;
use App\Services\AccountService;
use App\Services\ActivityHistoryService;
use App\Services\ActivityLogService;
use App\Services\AuthenticationService;
use App\Services\BackupService;
use App\Services\EntrySearchService;
use App\Services\EntryService;
use App\Services\OwnAccountService;
use App\Services\PhotoNumberPrefixService;
use App\Services\PhotoNumberService;
use App\Services\PrintReportService;
use App\Services\PrintStatusService;
use App\Services\RoleService;
use App\Services\UserPreferenceService;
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
        AccountServiceContract::class => AccountService::class,
        ActivityHistoryServiceContract::class => ActivityHistoryService::class,
        ActivityLogServiceContract::class => ActivityLogService::class,
        AuthenticationServiceContract::class => AuthenticationService::class,
        BackupServiceContract::class => BackupService::class,
        EntrySearchServiceContract::class => EntrySearchService::class,
        EntryServiceContract::class => EntryService::class,
        OwnAccountServiceContract::class => OwnAccountService::class,
        PhotoNumberPrefixServiceContract::class => PhotoNumberPrefixService::class,
        PhotoNumberServiceContract::class => PhotoNumberService::class,
        PrintReportServiceContract::class => PrintReportService::class,
        PrintStatusServiceContract::class => PrintStatusService::class,
        RoleServiceContract::class => RoleService::class,
        UserPreferenceServiceContract::class => UserPreferenceService::class,

        // Repositories
        ActivityLogRepositoryContract::class => ActivityLogRepository::class,
        DatabaseSnapshotRepositoryContract::class => DatabaseSnapshotRepository::class,
        EntryRepositoryContract::class => EntryRepository::class,
        PhotoNumberPrefixRepositoryContract::class => PhotoNumberPrefixRepository::class,
        PhotoNumberRepositoryContract::class => PhotoNumberRepository::class,
        PermissionRepositoryContract::class => PermissionRepository::class,
        PrintEventRepositoryContract::class => PrintEventRepository::class,
        RoleRepositoryContract::class => RoleRepository::class,
        SystemStatusRepositoryContract::class => SystemStatusRepository::class,
        UserRepositoryContract::class => UserRepository::class,
    ];
}
