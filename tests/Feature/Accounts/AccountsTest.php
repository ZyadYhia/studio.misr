<?php

use App\Contracts\Services\AccountServiceContract;
use App\DataTransferObjects\Output\AccountData;
use App\Enums\Role;
use App\Events\Accounts\AccountCreated;
use App\Events\Accounts\AccountDisabled;
use App\Events\Accounts\AccountEnabled;
use App\Events\Accounts\AccountLoginReset;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\delete;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;

/*
 * The accounts screen (PRD 03 D3-11, D3-13 – D3-15, D3-26, D3-28, D3-31 –
 * D3-35, D3-47 – D3-50; TDR-009 – TDR-011, TDR-018; T-008).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

/**
 * @param  array<string, mixed>  $attributes
 */
function account(Role|string $role, array $attributes = []): User
{
    $user = User::factory()->create($attributes);
    $user->assignRole($role instanceof Role ? $role->value : $role);

    return $user;
}

function laterRole(): string
{
    RoleModel::create(['name' => 'مصوّر', 'guard_name' => 'web']);

    return 'مصوّر';
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function newAccount(array $overrides = []): array
{
    return [
        'name' => 'حسام فتحي',
        'username' => 'hossam',
        'role' => Role::Staff->value,
        'method' => 'pin',
        'secret' => '4321',
        ...$overrides,
    ];
}

describe('the list', function () {
    it('shows owners every account but super admins, oldest first, as DTOs', function () {
        account(Role::SuperAdmin, ['username' => 'zyad']);
        $owner = account(Role::StudioOwner, ['username' => 'mahmoud']);
        $owner->forceFill(['pin' => null, 'password' => 'secret-pass'])->save();
        $staff = account(Role::Staff, ['username' => 'karim']);
        account(Role::Client, ['username' => 'client']);
        account(Role::Staff, ['username' => 'ahmed', 'is_active' => false]);
        account(Role::Staff, ['username' => 'hossam', 'locked_until' => Date::now()->addMinutes(2)]);

        actingAs($owner)
            ->get(route('accounts.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('accounts/index')
                ->has('accounts', 5)
                ->where('accounts.0', [
                    'id' => $owner->id,
                    'name' => $owner->name,
                    'username' => 'mahmoud',
                    'role' => 'studio_owner',
                    'loginMethod' => 'password',
                    'isActive' => true,
                    'isLocked' => false,
                ])
                ->where('accounts.1.id', $staff->id)
                ->where('accounts.1.loginMethod', 'pin')
                ->where('accounts.2.role', 'client')
                ->where('accounts.3.isActive', false)
                ->where('accounts.4.isLocked', true)
                ->where('abilities', [
                    'creatableRoles' => ['staff', 'studio_owner', 'client'],
                    'manageOwnerAccounts' => false,
                    'manageOtherAccounts' => true,
                    'changeRoles' => false,
                ])
                ->where('laterRoles', []));
    });

    it('shows the super admin every account, super admins included', function () {
        $admin = account(Role::SuperAdmin, ['username' => 'zyad']);
        account(Role::StudioOwner);

        actingAs($admin)
            ->get(route('accounts.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('accounts', 2)
                ->where('accounts.0.role', 'super_admin')
                ->where('abilities.manageOwnerAccounts', true)
                ->where('abilities.manageOtherAccounts', true));
    });

    it('shows a later-created role by its saved name (D3-46)', function () {
        $role = laterRole();
        account($role);

        actingAs(account(Role::StudioOwner))
            ->get(route('accounts.index'))
            ->assertInertia(fn (Assert $page) => $page->where('accounts.0.role', $role));
    });

    it('refuses staff (D3-15)', function () {
        actingAs(account(Role::Staff))->get(route('accounts.index'))->assertForbidden();
    });

    it('sends "عميل" back to the customer form', function () {
        actingAs(account(Role::Client))
            ->get(route('accounts.index'))
            ->assertRedirect(route('entries.create'));
    });

    it('sends guests to the login page', function () {
        get(route('accounts.index'))->assertRedirect(route('login'));
    });

    it('returns output DTOs from the service, never models', function () {
        account(Role::Staff);

        foreach (app(AccountServiceContract::class)->list(true) as $row) {
            expect($row)->toBeInstanceOf(AccountData::class);
        }
    });
});

describe('creating accounts', function () {
    it('lets owners and the super admin create staff, owner and "عميل" accounts', function (Role $creator, Role $role) {
        Event::fake([AccountCreated::class]);

        actingAs(account($creator))
            ->post(route('accounts.store'), newAccount(['role' => $role->value]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $created = User::query()->where('username', 'hossam')->sole();

        expect($created->hasRole($role))->toBeTrue()
            ->and($created->is_active)->toBeTrue()
            ->and($created->password)->toBeNull()
            ->and(Hash::check('4321', (string) $created->pin))->toBeTrue();

        Event::assertDispatched(AccountCreated::class, fn (AccountCreated $event) => $event->ids === [$created->id]);
    })->with([Role::StudioOwner, Role::SuperAdmin])->with([Role::Staff, Role::StudioOwner, Role::Client]);

    it('refuses staff and "عميل" (D3-15)', function (Role $creator) {
        $response = actingAs(account($creator))->post(route('accounts.store'), newAccount());

        $creator === Role::Client
            ? $response->assertRedirect(route('entries.create'))
            : $response->assertForbidden();

        expect(User::query()->where('username', 'hossam')->exists())->toBeFalse();
    })->with([Role::Staff, Role::Client]);

    it('allows a shared staff account (D3-13)', function () {
        actingAs(account(Role::StudioOwner))
            ->post(route('accounts.store'), newAccount(['name' => 'الاستقبال', 'username' => 'reception']))
            ->assertSessionHasNoErrors();

        expect(User::query()->where('username', 'reception')->exists())->toBeTrue();
    });

    it('gives an owner account a password when chosen (D3-18)', function () {
        actingAs(account(Role::StudioOwner))
            ->post(route('accounts.store'), newAccount(['role' => 'studio_owner', 'method' => 'password', 'secret' => 'a-long-password']))
            ->assertSessionHasNoErrors();

        $created = User::query()->where('username', 'hossam')->sole();

        expect($created->pin)->toBeNull()
            ->and(Hash::check('a-long-password', (string) $created->password))->toBeTrue();
    });

    it('refuses a password for staff and "عميل" (TDR-009)', function (Role $role) {
        actingAs(account(Role::SuperAdmin))
            ->post(route('accounts.store'), newAccount(['role' => $role->value, 'method' => 'password', 'secret' => 'a-long-password']))
            ->assertSessionHasErrors('method');
    })->with([Role::Staff, Role::Client]);

    it('refuses a super admin or unknown role, and a later-created role for the owner (D3-39, T-017)', function () {
        $role = laterRole();

        foreach (['super_admin', 'nobody'] as $value) {
            actingAs(account(Role::SuperAdmin))
                ->post(route('accounts.store'), newAccount(['role' => $value]))
                ->assertSessionHasErrors('role');
        }

        actingAs(account(Role::StudioOwner))
            ->post(route('accounts.store'), newAccount(['role' => $role]))
            ->assertSessionHasErrors('role');

        expect(User::query()->where('username', 'hossam')->exists())->toBeFalse();
    });

    it('validates the fields', function (string $field, string $value) {
        account(Role::Staff, ['username' => 'karim']);

        actingAs(account(Role::StudioOwner))
            ->post(route('accounts.store'), newAccount([$field => $value]))
            ->assertSessionHasErrors($field);
    })->with([
        'no name' => ['name', ''],
        'no username' => ['username', ''],
        'username with a space' => ['username', 'ka rim'],
        'Arabic username' => ['username', 'كريم'],
        'taken username' => ['username', 'karim'],
        'taken username, other case' => ['username', 'KARIM'],
        'PIN too short' => ['secret', '123'],
        'PIN with letters' => ['secret', '12a4'],
        'PIN in Arabic digits' => ['secret', '١٢٣٤'],
        'no PIN' => ['secret', ''],
        'unknown method' => ['method', 'card'],
    ]);

    it('saves the username in lowercase', function () {
        actingAs(account(Role::StudioOwner))
            ->post(route('accounts.store'), newAccount(['username' => 'Hossam.F_1-2']))
            ->assertSessionHasNoErrors();

        expect(User::query()->where('username', 'hossam.f_1-2')->exists())->toBeTrue();
    });

    it('logs the creation without the PIN (D3-24)', function () {
        $owner = account(Role::StudioOwner);

        actingAs($owner)->post(route('accounts.store'), newAccount());

        $row = Activity::query()->where('event', 'account.created')->sole();
        $created = User::query()->where('username', 'hossam')->sole();

        expect($row->causer?->is($owner))->toBeTrue()
            ->and($row->subject?->is($created))->toBeTrue()
            ->and($row->attribute_changes?->get('attributes'))->toBe([
                'name' => 'حسام فتحي',
                'username' => 'hossam',
                'role' => 'staff',
                'method' => 'pin',
            ])
            ->and(Activity::query()->get()->toJson())->not->toContain('4321');
    });

    it('lets the new account log in', function () {
        actingAs(account(Role::StudioOwner))->post(route('accounts.store'), newAccount());
        auth()->logout();

        post(route('login.store'), ['username' => 'hossam', 'password' => '4321']);

        expect(auth()->user()?->username)->toBe('hossam');
    });
});

describe('disabling and re-enabling', function () {
    it('lets owners and the super admin disable and re-enable staff, "عميل" and later-role accounts (D3-11, D3-34, D3-47)', function (Role $actor, string $target) {
        Event::fake([AccountDisabled::class, AccountEnabled::class]);
        $account = account($target === 'later' ? laterRole() : $target);

        actingAs(account($actor))->patch(route('accounts.disable', $account))->assertRedirect();
        expect($account->refresh()->is_active)->toBeFalse();
        Event::assertDispatched(AccountDisabled::class, fn (AccountDisabled $event) => $event->ids === [$account->id]);

        actingAs(account($actor))->patch(route('accounts.enable', $account))->assertRedirect();
        expect($account->refresh()->is_active)->toBeTrue();
        Event::assertDispatched(AccountEnabled::class, fn (AccountEnabled $event) => $event->ids === [$account->id]);
    })->with([Role::StudioOwner, Role::SuperAdmin])->with(['staff', 'client', 'later']);

    it('lets only the super admin disable and re-enable owner accounts (D3-31, D3-34)', function () {
        $owner = account(Role::StudioOwner);

        actingAs(account(Role::StudioOwner))->patch(route('accounts.disable', $owner))->assertForbidden();
        expect($owner->refresh()->is_active)->toBeTrue();

        actingAs(account(Role::SuperAdmin))->patch(route('accounts.disable', $owner))->assertRedirect();
        expect($owner->refresh()->is_active)->toBeFalse();

        actingAs(account(Role::StudioOwner))->patch(route('accounts.enable', $owner))->assertForbidden();
        expect($owner->refresh()->is_active)->toBeFalse();

        actingAs(account(Role::SuperAdmin))->patch(route('accounts.enable', $owner))->assertRedirect();
        expect($owner->refresh()->is_active)->toBeTrue();
    });

    it('never changes a super admin account from the screen (D3-49)', function () {
        $other = account(Role::SuperAdmin);
        $admin = account(Role::SuperAdmin);

        foreach ([$other, $admin] as $target) {
            actingAs($admin)->patch(route('accounts.disable', $target))->assertForbidden();
            actingAs($admin)->put(route('accounts.login.reset', $target), ['method' => 'pin', 'secret' => '1111'])->assertForbidden();
            actingAs(account(Role::StudioOwner))->patch(route('accounts.disable', $target))->assertForbidden();
            expect($target->refresh()->is_active)->toBeTrue();
        }
    });

    it('refuses staff', function () {
        $other = account(Role::Staff);

        actingAs(account(Role::Staff))->patch(route('accounts.disable', $other))->assertForbidden();
        expect($other->refresh()->is_active)->toBeTrue();
    });

    it('logs disabling and re-enabling (D3-24)', function () {
        $owner = account(Role::StudioOwner);
        $staff = account(Role::Staff);

        actingAs($owner)->patch(route('accounts.disable', $staff));
        actingAs($owner)->patch(route('accounts.enable', $staff));

        $rows = Activity::query()->orderBy('id')->get();

        expect($rows->pluck('event')->all())->toBe(['account.disabled', 'account.enabled'])
            ->and($rows[0]->subject?->is($staff))->toBeTrue()
            ->and($rows[0]->attribute_changes?->get('old'))->toBe(['is_active' => true])
            ->and($rows[0]->attribute_changes?->get('attributes'))->toBe(['is_active' => false]);
    });

    it('does nothing when the account is already in that state', function () {
        Event::fake([AccountDisabled::class]);
        $staff = account(Role::Staff, ['is_active' => false]);

        actingAs(account(Role::StudioOwner))->patch(route('accounts.disable', $staff))->assertRedirect();

        expect(Activity::query()->count())->toBe(0);
        Event::assertNotDispatched(AccountDisabled::class);
    });

    it('logs out a disabled account on its next request (D3-50)', function () {
        $staff = account(Role::Staff);

        actingAs($staff)->get(route('entries.waiting'))->assertOk();

        $staff->forceFill(['is_active' => false])->save();

        actingAs($staff)->get(route('entries.waiting'))->assertRedirect(route('login'));
        expect(auth()->check())->toBeFalse();
    });

    it('sends a disabled account to the login page after a PATCH too (D3-50)', function () {
        $staff = account(Role::Staff, ['is_active' => false]);

        actingAs($staff)
            ->withHeader('X-Inertia', 'true')
            ->patch(route('preferences.theme.update'), ['theme' => 'dark'])
            ->assertStatus(303)
            ->assertRedirect(route('login'));
        expect(auth()->check())->toBeFalse();
    });

    it('refuses an unknown account', function () {
        actingAs(account(Role::SuperAdmin))->patch('/accounts/999/disable')->assertNotFound();
    });

    it('has no way to delete an account (D3-11)', function () {
        $staff = account(Role::Staff);

        actingAs(account(Role::SuperAdmin));
        delete("/accounts/{$staff->id}")->assertStatus(405);

        expect($staff->fresh())->not->toBeNull();
    });
});

describe('resetting logins', function () {
    it('lets owners and the super admin give staff, "عميل" and later-role accounts a new PIN (D3-26, D3-32, D3-47)', function (Role $actor, string $target) {
        Event::fake([AccountLoginReset::class]);
        $account = account($target === 'later' ? laterRole() : $target, [
            'failed_login_attempts' => 5,
            'locked_until' => Date::now()->addMinutes(2),
        ]);

        actingAs(account($actor))
            ->put(route('accounts.login.reset', $account), ['method' => 'pin', 'secret' => '9876'])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $account->refresh();

        expect(Hash::check('9876', (string) $account->pin))->toBeTrue()
            ->and($account->locked_until)->toBeNull()
            ->and($account->failed_login_attempts)->toBe(0);

        Event::assertDispatched(AccountLoginReset::class, fn (AccountLoginReset $event) => $event->ids === [$account->id]);
    })->with([Role::StudioOwner, Role::SuperAdmin])->with(['staff', 'client', 'later']);

    it('refuses a password for staff', function () {
        $staff = account(Role::Staff);

        actingAs(account(Role::SuperAdmin))
            ->put(route('accounts.login.reset', $staff), ['method' => 'password', 'secret' => 'a-long-password'])
            ->assertSessionHasErrors('method');
    });

    it('lets only the super admin reset an owner, with a PIN or a password (D3-28, D3-48)', function () {
        $owner = account(Role::StudioOwner);

        actingAs(account(Role::StudioOwner))
            ->put(route('accounts.login.reset', $owner), ['method' => 'pin', 'secret' => '1111'])
            ->assertForbidden();

        actingAs(account(Role::SuperAdmin))
            ->put(route('accounts.login.reset', $owner), ['method' => 'password', 'secret' => 'a-long-password'])
            ->assertSessionHasNoErrors();

        $owner->refresh();

        expect($owner->pin)->toBeNull()
            ->and(Hash::check('a-long-password', (string) $owner->password))->toBeTrue();
    });

    it('validates the PIN', function () {
        actingAs(account(Role::StudioOwner))
            ->put(route('accounts.login.reset', account(Role::Staff)), ['method' => 'pin', 'secret' => '12'])
            ->assertSessionHasErrors('secret');
    });

    it('logs the reset with the method only (TDR-011)', function () {
        $owner = account(Role::StudioOwner);
        $staff = account(Role::Staff);

        actingAs($owner)->put(route('accounts.login.reset', $staff), ['method' => 'pin', 'secret' => '9876']);

        $row = Activity::query()->where('event', 'auth.login_reset')->sole();

        expect($row->causer?->is($owner))->toBeTrue()
            ->and($row->subject?->is($staff))->toBeTrue()
            ->and($row->attribute_changes?->get('attributes'))->toBe(['method' => 'pin'])
            ->and(Activity::query()->get()->toJson())->not->toContain('9876');
    });
});
