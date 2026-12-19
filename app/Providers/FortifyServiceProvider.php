<?php

namespace App\Providers;

use App\Actions\Fortify\AttemptToAuthenticate;
use App\Contracts\Services\AuthenticationServiceContract;
use App\Exceptions\AccountLockedException;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Laravel\Fortify\Actions\CanonicalizeUsername;
use Laravel\Fortify\Actions\PrepareAuthenticatedSession;
use Laravel\Fortify\Fortify;
use Laravel\Fortify\Http\Requests\LoginRequest as FortifyLoginRequest;

/**
 * Fortify keeps only login and logout (TDR-009). The check itself runs in
 * AuthenticationServiceContract (architecture.md §6): PIN or password, the
 * per-account lock (which replaces Fortify's per-minute throttle) and the
 * activity log.
 */
class FortifyServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Login and logout are registered in routes/auth.php; Fortify's other
        // routes (e.g. password confirmation) are not offered (TDR-009).
        Fortify::ignoreRoutes();

        $this->app->bind(FortifyLoginRequest::class, LoginRequest::class);
    }

    public function boot(): void
    {
        $this->configureViews();
        $this->configureAuthentication();
    }

    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'users' => $this->app->make(AuthenticationServiceContract::class)->loginOptions(),
        ]));
    }

    private function configureAuthentication(): void
    {
        // Fortify's own pipeline without its login throttle (TDR-009); wrong
        // details come back under their own key (DS-28).
        Fortify::authenticateThrough(fn () => [
            CanonicalizeUsername::class,
            AttemptToAuthenticate::class,
            PrepareAuthenticatedSession::class,
        ]);

        Fortify::authenticateUsing(function (Request $request): ?User {
            if (! $request instanceof LoginRequest) {
                return null;
            }

            try {
                return $this->app->make(AuthenticationServiceContract::class)->authenticate($request->toData());
            } catch (AccountLockedException $exception) {
                // Its own key, so the login page shows it as the locked-account
                // Alert, apart from wrong details (design-system.md DS-28).
                throw ValidationException::withMessages([
                    'locked' => [__('auth.locked', ['minutes' => $exception->minutesLeft])],
                ]);
            }
        });
    }
}
