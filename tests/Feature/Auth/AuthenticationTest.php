<?php

use App\Enums\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Route;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Symfony\Component\HttpFoundation\Response;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertAuthenticatedAs;
use function Pest\Laravel\assertGuest;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;
use function Pest\Laravel\travel;

/*
 * Login by PIN or password, the wrong-try lock and the activity rows
 * (PRD 03 D3-16 – D3-27, TDR-009, TDR-011; T-006).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

/**
 * @return TestResponse<Response>
 */
function logIn(string $username, string $secret): TestResponse
{
    return post(route('login.store'), ['username' => $username, 'password' => $secret]);
}

describe('the login screen', function () {
    it('lists active users by name, without super admins and disabled accounts', function () {
        User::factory()->create(['name' => 'منى', 'username' => 'mona'])->assignRole(Role::Staff);
        User::factory()->withPassword()->create(['name' => 'أحمد', 'username' => 'owner'])->assignRole(Role::StudioOwner);
        User::factory()->create(['name' => 'عميل', 'username' => 'tablet'])->assignRole(Role::Client);
        User::factory()->withPassword()->create(['name' => 'Zyad', 'username' => 'zyad'])->assignRole(Role::SuperAdmin);
        User::factory()->inactive()->create(['name' => 'سارة', 'username' => 'sara'])->assignRole(Role::Staff);

        get(route('login'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/login')
                ->where('users', [
                    ['username' => 'owner', 'name' => 'أحمد'],
                    ['username' => 'tablet', 'name' => 'عميل'],
                    ['username' => 'mona', 'name' => 'منى'],
                ]));
    });

    it('sends only usernames and names, never PINs or other account data', function () {
        User::factory()->create()->assignRole(Role::Staff);

        get(route('login'))->assertInertia(fn (Assert $page) => $page
            ->has('users.0', fn (Assert $user) => $user->hasAll(['username', 'name'])));
    });
});

describe('logging in', function () {
    it('logs staff in with a 4-digit PIN', function () {
        $staff = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

        logIn('mona', '1234')->assertRedirect(route('dashboard', absolute: false));

        assertAuthenticatedAs($staff);
    });

    it('logs the "عميل" account in with a PIN', function () {
        $client = User::factory()->create(['username' => 'tablet'])->assignRole(Role::Client);

        logIn('tablet', '1234')->assertRedirect(route('dashboard', absolute: false));

        assertAuthenticatedAs($client);
    });

    it('logs an owner or super admin in with their password', function (Role $role) {
        $user = User::factory()->withPassword()->create(['username' => 'boss'])->assignRole($role);

        logIn('boss', 'password')->assertRedirect(route('dashboard', absolute: false));

        assertAuthenticatedAs($user);
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('logs an owner or super admin in with their PIN when that is their method', function (Role $role) {
        $user = User::factory()->create(['username' => 'boss'])->assignRole($role);

        logIn('boss', '1234');

        assertAuthenticatedAs($user);
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('checks only the account\'s own method: a password account refuses its old PIN', function () {
        User::factory()->withPassword()->create(['username' => 'boss'])->assignRole(Role::StudioOwner);

        logIn('boss', '1234')->assertSessionHasErrors(['username' => 'بيانات الدخول غير صحيحة']);

        assertGuest();
    });

    it('accepts a typed username in any letter case', function () {
        $user = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

        logIn('MONA', '1234');

        assertAuthenticatedAs($user);
    });

    it('refuses a wrong PIN with the generic message', function () {
        User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

        logIn('mona', '0000')->assertSessionHasErrors(['username' => 'بيانات الدخول غير صحيحة']);

        assertGuest();
    });

    it('refuses a disabled account with the same message and counts nothing', function () {
        $user = User::factory()->inactive()->create(['username' => 'sara'])->assignRole(Role::Staff);

        logIn('sara', '1234')->assertSessionHasErrors(['username' => 'بيانات الدخول غير صحيحة']);

        assertGuest();
        expect($user->refresh()->failed_login_attempts)->toBe(0);
    });

    it('refuses an unknown username with the same message', function () {
        logIn('nobody', '1234')->assertSessionHasErrors(['username' => 'بيانات الدخول غير صحيحة']);

        assertGuest();
    });

    it('needs a username and a PIN or password', function () {
        post(route('login.store'), [])->assertSessionHasErrors(['username', 'password']);
    });
});

function mona(): User
{
    return User::query()->where('username', 'mona')->sole();
}

function lockMona(): void
{
    mona()->forceFill(['failed_login_attempts' => 5, 'locked_until' => Date::now()->addMinutes(3)])->save();
}

describe('the wrong-try lock', function () {
    beforeEach(function () {
        Date::setTestNow('2026-12-15 10:00:00');
        User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);
    });

    it('counts each wrong try on the account', function () {
        logIn('mona', '0000');
        logIn('mona', '0000');

        expect(mona()->failed_login_attempts)->toBe(2)
            ->and(mona()->locked_until)->toBeNull();
    });

    it('locks the account for 3 minutes on the 5th wrong try', function () {
        foreach (range(1, 4) as $try) {
            logIn('mona', '0000');
        }

        logIn('mona', '0000')->assertSessionHasErrors([
            'username' => 'تم إيقاف الحساب مؤقتًا بسبب محاولات خاطئة. حاول مرة أخرى بعد 3 دقائق.',
        ]);

        expect(mona()->failed_login_attempts)->toBe(5)
            ->and(mona()->locked_until?->toDateTimeString())->toBe('2026-12-15 10:03:00');
    });

    it('refuses even the right PIN while locked, and does not count those tries', function () {
        lockMona();
        travel(1)->minutes();

        logIn('mona', '1234')->assertSessionHasErrors([
            'username' => 'تم إيقاف الحساب مؤقتًا بسبب محاولات خاطئة. حاول مرة أخرى بعد 2 دقائق.',
        ]);

        assertGuest();
        expect(mona()->failed_login_attempts)->toBe(5);
    });

    it('lets the user in after the lock ends and resets the count', function () {
        lockMona();
        travel(3)->minutes();

        logIn('mona', '1234');

        assertAuthenticatedAs(mona());
        expect(mona()->failed_login_attempts)->toBe(0)
            ->and(mona()->locked_until)->toBeNull();
    });

    it('gives 5 new tries when the lock ends', function () {
        lockMona();
        travel(3)->minutes();

        logIn('mona', '0000')->assertSessionHasErrors(['username' => 'بيانات الدخول غير صحيحة']);

        expect(mona()->failed_login_attempts)->toBe(1)
            ->and(mona()->locked_until)->toBeNull();
    });

    it('resets the count to 0 after a successful login', function () {
        logIn('mona', '0000');
        logIn('mona', '0000');
        logIn('mona', '1234');

        assertAuthenticatedAs(mona());
        expect(mona()->failed_login_attempts)->toBe(0);
    });

    it('counts per account', function () {
        $other = User::factory()->create(['username' => 'ali'])->assignRole(Role::Staff);

        logIn('mona', '0000');

        expect($other->refresh()->failed_login_attempts)->toBe(0);
    });

    it('has no per-minute throttle in front of the lock', function () {
        foreach (range(1, 4) as $try) {
            logIn('mona', '0000')->assertSessionHasErrors(['username' => 'بيانات الدخول غير صحيحة']);
        }

        logIn('mona', '0000')->assertStatus(302);
    });
});

describe('logging out', function () {
    it('logs any role out', function (Role $role) {
        $user = User::factory()->create()->assignRole($role);

        actingAs($user)->post(route('logout'))->assertRedirect(route('home'));

        assertGuest();
    })->with([Role::Staff, Role::Client, Role::StudioOwner, Role::SuperAdmin]);
});

describe('the activity log', function () {
    it('records a log in and a log out with the TDR-011 fields', function () {
        $user = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

        post(route('login.store'), ['username' => 'mona', 'password' => '1234'], [
            'User-Agent' => 'Studio PC',
        ]);
        post(route('logout'));

        $rows = Activity::query()->orderBy('id')->get();

        expect($rows->pluck('event')->all())->toBe(['auth.logged_in', 'auth.logged_out']);

        foreach ($rows as $row) {
            expect($row->causer?->is($user))->toBeTrue()
                ->and($row->properties?->only(['role', 'account', 'ip'])->all())->toBe([
                    'role' => 'staff',
                    'account' => 'mona',
                    'ip' => '127.0.0.1',
                ])
                ->and($row->properties?->has('user_agent'))->toBeTrue()
                ->and($row->created_at)->not->toBeNull();
        }
    });

    it('records failed tries and the lock, never the typed secret', function () {
        $user = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

        foreach (range(1, 5) as $try) {
            logIn('mona', '9876');
        }

        $events = Activity::query()->orderBy('id')->pluck('event')->all();

        expect($events)->toBe([
            'auth.login_failed', 'auth.login_failed', 'auth.login_failed', 'auth.login_failed',
            'auth.login_failed', 'auth.locked',
        ])
            ->and(Activity::query()->where('event', 'auth.locked')->sole()->causer?->is($user))->toBeTrue()
            ->and(Activity::query()->get()->toJson())->not->toContain('9876');
    });

    it('records a failed try on an unknown username with no user and the typed username', function () {
        logIn('nobody', '1234');

        $row = Activity::query()->sole();

        expect($row->event)->toBe('auth.login_failed')
            ->and($row->causer_id)->toBeNull()
            ->and($row->attribute_changes?->get('attributes'))->toBe([
                'username' => 'nobody',
                'reason' => 'unknown_username',
            ]);
    });
});

it('no longer offers the removed starter kit features', function (string $uri) {
    get($uri)->assertNotFound();
})->with([
    'registration' => '/register',
    'password reset' => '/forgot-password',
    'email verification' => '/email/verify',
    'two-factor challenge' => '/two-factor-challenge',
    'profile settings' => '/settings/profile',
    'security settings' => '/settings/security',
    'appearance settings' => '/settings/appearance',
    'delete account' => '/settings/delete',
    'password confirmation' => '/user/confirm-password',
    'password confirmation status' => '/user/confirmed-password-status',
]);

it('keeps only login and logout from Fortify', function () {
    $fortifyRoutes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn (Illuminate\Routing\Route $route) => str_starts_with($route->getActionName(), 'Laravel\\Fortify\\'))
        ->map(fn (Illuminate\Routing\Route $route) => $route->getName())
        ->sort()
        ->values()
        ->all();

    expect($fortifyRoutes)->toBe(['login', 'login.store', 'logout']);
});
