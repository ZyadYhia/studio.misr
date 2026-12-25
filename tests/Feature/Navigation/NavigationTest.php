<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Enums\Screen;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;

/*
 * The sidebar by permission, the landing page per role, the 403 page and the
 * "عميل" tablet kept on the customer form (T-021; PRD 03 D3-41, D3-8;
 * PRD 01 D1-23; design-system.md DS-25; TDR-010).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

/** A user with a built-in role, or a role created later (by name). */
function navigationUser(Role|string $role): User
{
    return User::factory()->create()->assignRole($role instanceof Role ? $role->value : $role);
}

/**
 * A role created later (D3-37) with exactly these permissions.
 *
 * @param  list<Permission>  $permissions
 */
function navigationRole(string $name, array $permissions): void
{
    RoleModel::findOrCreate($name)
        ->syncPermissions(array_map(fn (Permission $permission): string => $permission->value, $permissions));
}

/**
 * @param  list<Screen>  $screens
 * @return list<string>
 */
function screenNames(array $screens): array
{
    return array_map(fn (Screen $screen): string => $screen->value, $screens);
}

describe('landing page', function () {
    it('sends each built-in role to its page from "/"', function (Role $role, Screen $landing) {
        actingAs(navigationUser($role))
            ->get(route('home'))
            ->assertRedirect(route($landing->value, absolute: false));
    })->with([
        'staff' => [Role::Staff, Screen::WaitingForPhotoNumber],
        'studio owner' => [Role::StudioOwner, Screen::PrintingReport],
        'super admin' => [Role::SuperAdmin, Screen::PrintingReport],
        'عميل' => [Role::Client, Screen::CustomerEntry],
    ]);

    it('lands each built-in role on its page right after login', function (Role $role, Screen $landing) {
        $user = User::factory()->withPassword()->create(['username' => 'someone'])->assignRole($role);

        post(route('login.store'), ['username' => 'someone', 'password' => 'password'])
            ->assertRedirect(route('home', absolute: false));

        actingAs($user)->get(route('home'))->assertRedirect(route($landing->value, absolute: false));
    })->with([
        'staff' => [Role::Staff, Screen::WaitingForPhotoNumber],
        'studio owner' => [Role::StudioOwner, Screen::PrintingReport],
        'super admin' => [Role::SuperAdmin, Screen::PrintingReport],
        'عميل' => [Role::Client, Screen::CustomerEntry],
    ]);

    it('sends a role created later to the first menu screen it may open', function () {
        navigationRole('reception', [Permission::ViewPrintingReport, Permission::SearchAndCopy]);

        actingAs(navigationUser('reception'))
            ->get(route('home'))
            ->assertRedirect(route(Screen::Search->value, absolute: false));
    });

    it('sends a built-in role that lost its page\'s permission to its first allowed screen', function () {
        RoleModel::findByName(Role::Staff->value)->revokePermissionTo(Permission::AddPhotoNumber->value);

        actingAs(navigationUser(Role::Staff))
            ->get(route('home'))
            ->assertRedirect(route(Screen::CustomerEntry->value, absolute: false));
    });

    it('shows the 403 page without a way back when no screen is allowed', function () {
        navigationRole('profile-only', [Permission::EditOwnProfile]);

        actingAs(navigationUser('profile-only'))
            ->get(route('home'))
            ->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page
                ->component('errors/forbidden')
                ->where('navigation.screens', [])
                ->where('navigation.home', null));
    });

    it('sends a guest from "/" to the login page', function () {
        get(route('home'))->assertRedirect(route('login'));
    });
});

describe('menu', function () {
    it('lists only the screens each role may open, in menu order', function (Role $role, array $screens) {
        actingAs(navigationUser($role))
            ->get(route(Screen::landingFor($role)->value))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('navigation.screens', $screens)
                ->where('navigation.tablet', $role === Role::Client));
    })->with([
        'staff' => [Role::Staff, screenNames([Screen::CustomerEntry, Screen::WaitingForPhotoNumber, Screen::ReadyForPrinting, Screen::Search])],
        'studio owner' => [Role::StudioOwner, screenNames([Screen::CustomerEntry, Screen::WaitingForPhotoNumber, Screen::ReadyForPrinting, Screen::Search, Screen::PrintingReport, Screen::ActivityHistory, Screen::Settings, Screen::Accounts])],
        'super admin' => [Role::SuperAdmin, screenNames(Screen::cases())],
        'عميل' => [Role::Client, []],
    ]);

    it('shows a role\'s new permission on the next page load', function () {
        $user = navigationUser(Role::Staff);

        $staffScreens = [Screen::CustomerEntry, Screen::WaitingForPhotoNumber, Screen::ReadyForPrinting, Screen::Search];

        actingAs($user)->get(route(Screen::Search->value))
            ->assertInertia(fn (Assert $page) => $page->where('navigation.screens', screenNames($staffScreens)));

        RoleModel::findByName(Role::Staff->value)->givePermissionTo(Permission::ViewPrintingReport->value);

        actingAs($user)->get(route(Screen::Search->value))
            ->assertInertia(fn (Assert $page) => $page->where('navigation.screens', screenNames([...$staffScreens, Screen::PrintingReport])));
    });

    it('shares no navigation and no role with guests', function () {
        get(route('login'))->assertInertia(fn (Assert $page) => $page
            ->where('navigation', null)
            ->where('auth.role', null));
    });

    it('shares the account\'s one role for the sidebar footer', function (Role $role) {
        actingAs(navigationUser($role))->get(route(Screen::CustomerEntry->value))
            ->assertInertia(fn (Assert $page) => $page->where('auth.role', $role->value));
    })->with(Role::cases());

    it('shares a role made later by its saved name, and none for an account with no role', function () {
        navigationRole('الاستقبال', [Screen::Search->permission()]);

        actingAs(navigationUser('الاستقبال'))->get(route(Screen::Search->value))
            ->assertInertia(fn (Assert $page) => $page->where('auth.role', 'الاستقبال'));

        actingAs(User::factory()->create())->get(route(Screen::Search->value))
            ->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page->where('auth.role', null));

    });
});

describe('screens', function () {
    it('opens each screen only with its permission', function (Screen $screen) {
        navigationRole('only-this', [$screen->permission()]);
        navigationRole('nothing', []);

        actingAs(navigationUser('only-this'))->get(route($screen->value))->assertOk();
        actingAs(navigationUser('nothing'))->get(route($screen->value))->assertForbidden();
    })->with(Screen::cases());

    it('answers a URL that matches no page with a 404 for everyone else', function () {
        actingAs(navigationUser(Role::Staff))->get('/no-such-page')->assertNotFound();
        get('/no-such-page')->assertNotFound();
    });

    it('shows a placeholder for screens not built yet', function () {
        actingAs(navigationUser(Role::Staff))
            ->get(route(Screen::WaitingForPhotoNumber->value))
            ->assertInertia(fn (Assert $page) => $page
                ->component('placeholder')
                ->where('screen', Screen::WaitingForPhotoNumber->value));
    });

    it('shows the 403 page inside the app with a way back to the landing page', function () {
        actingAs(navigationUser(Role::Staff))
            ->get(route(Screen::PrintingReport->value))
            ->assertForbidden()
            ->assertSee('<html lang="ar" dir="rtl"', escape: false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('errors/forbidden')
                ->where('navigation.home', route(Screen::WaitingForPhotoNumber->value, absolute: false)));
    });
});

describe('"عميل" tablet account', function () {
    it('opens the customer form with the tablet flag', function () {
        actingAs(navigationUser(Role::Client))
            ->get(route(Screen::CustomerEntry->value))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('entries/create')
                ->where('navigation.tablet', true)
                ->where('navigation.screens', []));
    });

    it('is sent back to the customer form from any other page', function (string $url) {
        actingAs(navigationUser(Role::Client))
            ->get($url)
            ->assertRedirect(route(Screen::CustomerEntry->value));
    })->with([
        '/entries/waiting',
        '/search',
        '/reports/printing',
        '/settings/photo-number-prefixes',
        '/login',
        'a URL that matches no page' => '/no-such-page',
    ]);

    it('can still save its light/dark choice and log out', function () {
        $client = navigationUser(Role::Client);

        actingAs($client)
            ->from(route(Screen::CustomerEntry->value))
            ->patch(route('preferences.theme.update'), ['theme' => 'dark'])
            ->assertRedirect(route(Screen::CustomerEntry->value));

        actingAs($client)->post(route('logout'))->assertRedirect('/');
    });

    it('cannot save a language to the account', function () {
        actingAs(navigationUser(Role::Client))
            ->patch(route('preferences.locale.update'), ['locale' => 'en'])
            ->assertRedirect(route(Screen::CustomerEntry->value));
    });
});
