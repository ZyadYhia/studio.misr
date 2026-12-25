<?php

use App\Enums\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertAuthenticatedAs;
use function Pest\Laravel\assertGuest;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;
use function Pest\Laravel\travel;
use function Pest\Laravel\withHeader;

/*
 * Staff, "عميل" and roles created later never expire; the super admin and the
 * studio owner are logged out after 30 minutes without use (PRD 03 D3-17 –
 * D3-19, D3-22, D3-44; TDR-009).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

it('keeps sessions for 10 years by default', function () {
    expect((string) file_get_contents(base_path('.env.example')))->toMatch('/^SESSION_LIFETIME=5256000$/m')
        ->and((string) file_get_contents(config_path('session.php')))->toContain("env('SESSION_LIFETIME', 5256000)")
        ->and(config('session.expire_on_close'))->toBeFalse();
});

it('logs the super admin and the studio owner out after 30 idle minutes', function (Role $role) {
    $user = User::factory()->create()->assignRole($role);

    actingAs($user)->get(route('reports.printing'))->assertOk();
    travel(30)->minutes();

    get(route('reports.printing'))->assertRedirect(route('login'));

    assertGuest();
    expect(Activity::query()->where('event', 'auth.logged_out')->sole()->causer?->is($user))->toBeTrue();
})->with([Role::SuperAdmin, Role::StudioOwner]);

it('keeps the super admin and the studio owner in while they keep using the app', function (Role $role) {
    $user = User::factory()->create()->assignRole($role);

    actingAs($user)->get(route('reports.printing'))->assertOk();

    foreach (range(1, 3) as $step) {
        travel(29)->minutes();
        get(route('reports.printing'))->assertOk();
    }

    assertAuthenticatedAs($user);
})->with([Role::SuperAdmin, Role::StudioOwner]);

it('does not count a live-update reload as use', function (Role $role) {
    $user = User::factory()->create()->assignRole($role);

    actingAs($user)->get(route('reports.printing'))->assertOk();

    // A screen left open, reloading itself on live updates (PRD 03 D3-45).
    travel(20)->minutes();
    withHeader('X-Live-Update', '1')->get(route('reports.printing'))->assertOk();
    travel(10)->minutes();

    withHeader('X-Live-Update', '1')->get(route('reports.printing'))->assertRedirect(route('login'));
    assertGuest();
})->with([Role::SuperAdmin, Role::StudioOwner]);

it('never opens the page of a late live reload after the next login (TDR-018, D3-41)', function () {
    $staff = User::factory()->create(['username' => 'karim', 'pin' => '1234'])->assignRole(Role::Staff);

    // The owner has logged out; their accounts screen's live reload lands now.
    withHeader('X-Live-Update', '1')->get(route('accounts.index'))->assertRedirect(route('login'));
    expect(session()->has('url.intended'))->toBeFalse();

    post(route('login.store'), ['username' => 'karim', 'password' => '1234'])->assertRedirect('/');
    assertAuthenticatedAs($staff);
});

it('still opens the page a logged-out user asked for after login', function () {
    get(route('accounts.index'))->assertRedirect(route('login'));

    expect(session('url.intended'))->toBe(route('accounts.index'));
});

it('does not count joining a live-update channel as use', function (Role $role) {
    $user = User::factory()->create()->assignRole($role);

    actingAs($user)->get(route('reports.printing'))->assertOk();

    // Echo joins the channel again after a reconnect (PRD 03 D3-45).
    travel(20)->minutes();
    post('/broadcasting/auth', ['socket_id' => '1234.5678', 'channel_name' => 'private-settings']);
    travel(10)->minutes();

    get(route('reports.printing'))->assertRedirect(route('login'));
    assertGuest();
})->with([Role::SuperAdmin, Role::StudioOwner]);

it('never logs staff, "عميل" or a role created later out', function (string $role) {
    RoleModel::findOrCreate('reception');
    $user = User::factory()->create()->assignRole($role);

    // "/" answers a logged-in user with their landing page (or the 403 page
    // for a role with no screen) and a guest with the login page.
    expect(actingAs($user)->get(route('home'))->headers->get('Location'))->not->toBe(route('login'));
    travel(400)->days();

    expect(get(route('home'))->headers->get('Location'))->not->toBe(route('login'));
    assertAuthenticatedAs($user);
})->with([Role::Staff->value, Role::Client->value, 'reception']);
