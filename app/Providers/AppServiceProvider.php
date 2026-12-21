<?php

namespace App\Providers;

use App\Enums\Role;
use App\Models\User;
use App\Policies\ActivityPolicy;
use App\Policies\RolePolicy;
use Carbon\CarbonImmutable;
use Google\Client as GoogleClient;
use Google\Service\Drive;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use League\Flysystem\Filesystem;
use Masbug\Flysystem\GoogleDriveAdapter;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureAuthorization();
        $this->configureGoogleDrive();
    }

    /**
     * The `google` disk: the studio owner's Google Drive for the daily backups,
     * through an OAuth client and refresh token kept in .env (TDR-016).
     */
    protected function configureGoogleDrive(): void
    {
        Storage::extend('google', function (Application $app, array $config): FilesystemAdapter {
            $value = fn (string $key, string $default = ''): string => is_string($config[$key] ?? null) ? $config[$key] : $default;

            $client = new GoogleClient;
            $client->setClientId($value('clientId'));
            $client->setClientSecret($value('clientSecret'));
            $client->refreshToken($value('refreshToken'));

            $adapter = new GoogleDriveAdapter(new Drive($client), $value('folder', '/'));

            return new FilesystemAdapter(new Filesystem($adapter, $config), $adapter, $config);
        });
    }

    /**
     * The super admin passes every permission check (TDR-010). Everything
     * else checks permissions, never role names. Returning null lets the
     * normal checks run for everyone else.
     */
    protected function configureAuthorization(): void
    {
        Gate::before(fn (User $user): ?bool => $user->hasRole(Role::SuperAdmin) ? true : null);

        // Activity is the package's model, so its policy is named here (T-016).
        Gate::policy(Activity::class, ActivityPolicy::class);

        // The roles are spatie's model too (T-017).
        Gate::policy(RoleModel::class, RolePolicy::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
