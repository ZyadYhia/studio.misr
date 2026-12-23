<?php

namespace App\Http\Middleware;

use App\Contracts\Services\BackupServiceContract;
use App\Enums\Permission;
use App\Models\User;
use App\Navigation\Navigation;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $seesBackupStatus = $user instanceof User && $user->can(Permission::SeeBackupStatus->value);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                // The account's one role (PRD 03 D3-39), shown under the name
                // in the sidebar footer (D3-46): a built-in role's key, which
                // the page translates, or the saved name of a role made later.
                'role' => $user instanceof User ? $user->getRoleNames()->first() : null,
            ],
            // The sidebar items, the landing page and whether this is the
            // "عميل" tablet account (PRD 03 D3-41, design-system.md DS-25).
            // Read on every request, so a permission change shows on the
            // next page load (T-017).
            'navigation' => $user instanceof User ? $this->navigation($user) : null,
            // The language and light/dark choice drive <html lang dir class>,
            // i18next and the theme (TDR-013, design-system.md DS-6, DS-7).
            'locale' => app()->getLocale(),
            'theme' => $user instanceof User ? $user->theme?->value : null,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Whether the user sees the failed-backup banner and receives its
            // live updates ("See backup status", PRD 03 D3-42, D3-43).
            'backupStatus' => $seesBackupStatus,
            // The banner itself, or null when there is nothing to show
            // (design-system.md DS-36). Reloaded on its own by the
            // `backup.status_changed` live update (TDR-018, T-026).
            'backupNotice' => fn () => $seesBackupStatus
                ? app(BackupServiceContract::class)->notice()
                : null,
        ];
    }

    /**
     * @return array{screens: list<string>, home: string|null, tablet: bool, account: bool}
     */
    private function navigation(User $user): array
    {
        $navigation = app(Navigation::class);

        return [
            'screens' => array_map(fn ($screen) => $screen->value, $navigation->screens($user)),
            'home' => $navigation->landingUrl($user),
            'tablet' => $navigation->isTabletOnly($user),
            // "My account settings" in the user menu (PRD 03 D3-60, T-024).
            'account' => $navigation->hasOwnAccount($user),
        ];
    }
}
