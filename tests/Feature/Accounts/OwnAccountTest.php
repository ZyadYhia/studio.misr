<?php

use App\Contracts\Services\OwnAccountServiceContract;
use App\DataTransferObjects\Output\OwnAccountData;
use App\Enums\ActivityGroup;
use App\Enums\Permission;
use App\Enums\Role;
use App\Events\Accounts\AccountLoginChanged;
use App\Events\Accounts\AccountProfileUpdated;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;
use Spatie\Permission\PermissionRegistrar;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\patch;
use function Pest\Laravel\post;
use function Pest\Laravel\put;
use function Pest\Laravel\seed;

/*
 * "My account settings" (PRD 03 D3-18, D3-29, D3-30, D3-33, D3-60; TDR-009,
 * TDR-011, TDR-018; T-024).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

/**
 * @param  array<string, mixed>  $attributes
 */
function ownAccountUser(Role|string $role, array $attributes = []): User
{
    $user = User::factory()->create($attributes);
    $user->assignRole($role instanceof Role ? $role->value : $role);

    return $user;
}

function withPassword(User $user, string $password = 'old-password'): User
{
    $user->forceFill(['pin' => null, 'password' => $password])->save();

    return $user;
}

/**
 * A role created later with the given permissions (PRD 03 D3-37).
 *
 * @param  list<Permission>  $permissions
 */
function laterRoleWith(array $permissions): string
{
    $role = RoleModel::create(['name' => 'مصوّر', 'guard_name' => 'web']);
    $role->givePermissionTo(array_map(fn (Permission $permission) => $permission->value, $permissions));
    app(PermissionRegistrar::class)->forgetCachedPermissions();

    return 'مصوّر';
}

describe('the screen', function () {
    it('shows the owner their account with both cards', function () {
        $owner = withPassword(ownAccountUser(Role::StudioOwner, ['name' => 'محمود سامي', 'username' => 'mahmoud']));

        actingAs($owner)
            ->get(route('account.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('account/edit')
                ->where('account', [
                    'name' => 'محمود سامي',
                    'username' => 'mahmoud',
                    'loginMethod' => 'password',
                    'canUsePassword' => true,
                ])
                ->where('abilities', ['editProfile' => true, 'changeLogin' => true])
                ->where('navigation.account', true));
    });

    it('lets the super admin use a password too (D3-29)', function () {
        actingAs(withPassword(ownAccountUser(Role::SuperAdmin)))
            ->get(route('account.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('account.canUsePassword', true)
                ->where('abilities', ['editProfile' => true, 'changeLogin' => true]));
    });

    it('shows staff the details card only (D3-33)', function () {
        actingAs(ownAccountUser(Role::Staff))
            ->get(route('account.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('account.loginMethod', 'pin')
                ->where('account.canUsePassword', false)
                ->where('abilities', ['editProfile' => true, 'changeLogin' => false])
                ->where('navigation.account', true));
    });

    it('opens for a later role with the login permission only, PIN only (D3-60)', function () {
        actingAs(ownAccountUser(laterRoleWith([Permission::ChangeOwnLoginMethod])))
            ->get(route('account.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('account.canUsePassword', false)
                ->where('abilities', ['editProfile' => false, 'changeLogin' => true]));
    });

    it('refuses a later role with neither permission and hides the menu link', function () {
        $user = ownAccountUser(laterRoleWith([Permission::SearchAndCopy]));

        actingAs($user)->get(route('account.edit'))->assertForbidden();
        actingAs($user)
            ->get(route('search.index'))
            ->assertInertia(fn (Assert $page) => $page->where('navigation.account', false));
    });

    it('sends "عميل" back to the customer form, even for a save (D3-33)', function () {
        $client = ownAccountUser(Role::Client, ['name' => 'عميل', 'username' => 'client']);

        actingAs($client)->get(route('account.edit'))->assertRedirect(route('entries.create'));
        actingAs($client)
            ->patch(route('account.profile.update'), ['name' => 'تابلت', 'username' => 'tablet'])
            ->assertRedirect(route('entries.create'));
        actingAs($client)
            ->put(route('account.login.update'), ['method' => 'pin', 'secret' => '1111', 'secret_confirmation' => '1111']);

        $client->refresh();
        expect($client->name)->toBe('عميل')
            ->and($client->username)->toBe('client')
            ->and(Hash::check('1111', (string) $client->pin))->toBeFalse();
    });

    it('sends guests to the login page', function () {
        get(route('account.edit'))->assertRedirect(route('login'));
        patch(route('account.profile.update'), [])->assertRedirect(route('login'));
        put(route('account.login.update'), [])->assertRedirect(route('login'));
    });

    it('returns an output DTO from the service, never a model', function () {
        actingAs(ownAccountUser(Role::Staff));

        expect(app(OwnAccountServiceContract::class)->show())->toBeInstanceOf(OwnAccountData::class);
    });
});

describe('name and username', function () {
    it('lets staff, owner and super admin edit their own (D3-33)', function (Role $role) {
        $user = ownAccountUser($role, ['name' => 'قديم', 'username' => 'old']);

        actingAs($user)
            ->patch(route('account.profile.update'), ['name' => '  اسم جديد ', 'username' => ' New.Name '])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $user->refresh();
        expect($user->name)->toBe('اسم جديد')->and($user->username)->toBe('new.name');
    })->with([Role::Staff, Role::StudioOwner, Role::SuperAdmin]);

    it('changes only the logged-in user', function () {
        $other = ownAccountUser(Role::Staff, ['name' => 'كريم', 'username' => 'karim']);

        actingAs(ownAccountUser(Role::StudioOwner))
            ->patch(route('account.profile.update'), ['name' => 'محمود', 'username' => 'mahmoud', 'id' => $other->id]);

        expect($other->refresh()->username)->toBe('karim');
    });

    it('keeps usernames unique, ignoring case, and allows keeping one\'s own', function () {
        ownAccountUser(Role::Staff, ['username' => 'karim']);
        $owner = ownAccountUser(Role::StudioOwner, ['name' => 'محمود', 'username' => 'mahmoud']);

        actingAs($owner)
            ->patch(route('account.profile.update'), ['name' => 'محمود', 'username' => 'KARIM'])
            ->assertSessionHasErrors(['username' => __('accounts.validation.username_taken')], errorBag: 'profile');

        actingAs($owner)
            ->patch(route('account.profile.update'), ['name' => 'محمود سامي', 'username' => 'mahmoud'])
            ->assertSessionHasNoErrors();

        expect($owner->refresh()->name)->toBe('محمود سامي');
    });

    it('uses the accounts screen\'s rules', function (array $data, string $field) {
        actingAs(ownAccountUser(Role::Staff))
            ->patch(route('account.profile.update'), ['name' => 'كريم', 'username' => 'karim', ...$data])
            ->assertSessionHasErrors($field, errorBag: 'profile');
    })->with([
        'empty name' => [['name' => '  '], 'name'],
        'long name' => [['name' => str_repeat('ا', 256)], 'name'],
        'empty username' => [['username' => ''], 'username'],
        'username with a space' => [['username' => 'karim adel'], 'username'],
        'Arabic username' => [['username' => 'كريم'], 'username'],
        'long username' => [['username' => str_repeat('a', 256)], 'username'],
    ]);

    it('refuses a later role without "Edit own name and username"', function () {
        $user = ownAccountUser(laterRoleWith([Permission::ChangeOwnLoginMethod]), ['username' => 'photo']);

        actingAs($user)
            ->patch(route('account.profile.update'), ['name' => 'مصور', 'username' => 'renamed'])
            ->assertForbidden();

        expect($user->refresh()->username)->toBe('photo');
    });

    it('logs only the fields that changed, and broadcasts after commit', function () {
        Event::fake([AccountProfileUpdated::class]);
        $staff = ownAccountUser(Role::Staff, ['name' => 'كريم', 'username' => 'karim']);

        actingAs($staff)->patch(route('account.profile.update'), ['name' => 'كريم عادل', 'username' => 'karim']);

        $row = Activity::query()->where('event', 'account.profile_updated')->sole();

        expect($row->causer?->is($staff))->toBeTrue()
            ->and($row->subject?->is($staff))->toBeTrue()
            ->and($row->attribute_changes?->get('old'))->toBe(['name' => 'كريم'])
            ->and($row->attribute_changes?->get('attributes'))->toBe(['name' => 'كريم عادل'])
            ->and(ActivityGroup::forAction('account.profile_updated'))->toBe(ActivityGroup::Accounts);

        Event::assertDispatched(AccountProfileUpdated::class, fn (AccountProfileUpdated $event) => $event->ids === [$staff->id]);
    });

    it('writes nothing when nothing changed', function () {
        Event::fake([AccountProfileUpdated::class]);
        $staff = ownAccountUser(Role::Staff, ['name' => 'كريم', 'username' => 'karim']);

        actingAs($staff)->patch(route('account.profile.update'), ['name' => 'كريم', 'username' => 'karim']);

        expect(Activity::query()->where('event', 'account.profile_updated')->count())->toBe(0);
        Event::assertNotDispatched(AccountProfileUpdated::class);
    });

    it('logs in with the new username', function () {
        $staff = ownAccountUser(Role::Staff, ['username' => 'karim', 'pin' => '1234']);

        actingAs($staff)->patch(route('account.profile.update'), ['name' => 'كريم', 'username' => 'karim.adel']);
        auth()->logout();

        post(route('login.store'), ['username' => 'karim.adel', 'password' => '1234']);

        expect(auth()->user()?->is($staff))->toBeTrue();
    });
});

describe('login method', function () {
    it('lets the owner switch from PIN to password and log in with it (D3-30)', function () {
        $owner = ownAccountUser(Role::StudioOwner, ['username' => 'mahmoud', 'pin' => '1234']);

        actingAs($owner)
            ->put(route('account.login.update'), ['method' => 'password', 'secret' => 'new-secret-pass', 'secret_confirmation' => 'new-secret-pass'])
            ->assertSessionHasNoErrors();

        $owner->refresh();
        expect($owner->pin)->toBeNull()->and(Hash::check('new-secret-pass', (string) $owner->password))->toBeTrue();

        auth()->logout();
        post(route('login.store'), ['username' => 'mahmoud', 'password' => '1234']);
        expect(auth()->check())->toBeFalse();

        post(route('login.store'), ['username' => 'mahmoud', 'password' => 'new-secret-pass']);
        expect(auth()->user()?->is($owner))->toBeTrue();
    });

    it('lets the super admin switch from password to PIN and log in with it (D3-29)', function () {
        $admin = withPassword(ownAccountUser(Role::SuperAdmin, ['username' => 'zyad']));

        actingAs($admin)
            ->put(route('account.login.update'), ['method' => 'pin', 'secret' => '2468', 'secret_confirmation' => '2468'])
            ->assertSessionHasNoErrors();

        expect($admin->refresh()->password)->toBeNull();

        auth()->logout();
        post(route('login.store'), ['username' => 'zyad', 'password' => '2468']);
        expect(auth()->user()?->is($admin))->toBeTrue();
    });

    it('clears a lock, like a reset (TDR-009)', function () {
        $owner = ownAccountUser(Role::StudioOwner, ['failed_login_attempts' => 3, 'locked_until' => Date::now()->addMinutes(2)]);

        actingAs($owner)->put(route('account.login.update'), ['method' => 'pin', 'secret' => '1357', 'secret_confirmation' => '1357']);

        $owner->refresh();
        expect($owner->failed_login_attempts)->toBe(0)->and($owner->locked_until)->toBeNull();
    });

    it('refuses staff changing their own PIN (D3-30)', function () {
        $staff = ownAccountUser(Role::Staff, ['pin' => '1234']);

        actingAs($staff)
            ->put(route('account.login.update'), ['method' => 'pin', 'secret' => '9999', 'secret_confirmation' => '9999'])
            ->assertForbidden();

        expect(Hash::check('1234', (string) $staff->refresh()->pin))->toBeTrue();
    });

    it('gives a later role with the login permission a PIN only (D3-18, D3-60)', function () {
        $user = ownAccountUser(laterRoleWith([Permission::ChangeOwnLoginMethod]), ['pin' => '1234']);

        actingAs($user)
            ->put(route('account.login.update'), ['method' => 'password', 'secret' => 'a-password', 'secret_confirmation' => 'a-password'])
            ->assertSessionHasErrors(['method' => __('accounts.validation.method')], errorBag: 'login');

        expect($user->refresh()->password)->toBeNull();

        actingAs($user)
            ->put(route('account.login.update'), ['method' => 'pin', 'secret' => '8642', 'secret_confirmation' => '8642'])
            ->assertSessionHasNoErrors();

        expect(Hash::check('8642', (string) $user->refresh()->pin))->toBeTrue();
    });

    it('validates the PIN, the password and the confirmation', function (array $data, string $field, ?string $message) {
        $response = actingAs(ownAccountUser(Role::StudioOwner))
            ->put(route('account.login.update'), $data);

        $response->assertSessionHasErrors($message === null ? $field : [$field => $message], errorBag: 'login');
    })->with([
        'three digits' => [['method' => 'pin', 'secret' => '123', 'secret_confirmation' => '123'], 'secret', null],
        'five digits' => [['method' => 'pin', 'secret' => '12345', 'secret_confirmation' => '12345'], 'secret', null],
        'Arabic digits' => [['method' => 'pin', 'secret' => '١٢٣٤', 'secret_confirmation' => '١٢٣٤'], 'secret', null],
        'letters' => [['method' => 'pin', 'secret' => 'abcd', 'secret_confirmation' => 'abcd'], 'secret', null],
        'empty password' => [['method' => 'password', 'secret' => '', 'secret_confirmation' => ''], 'secret', null],
        'long password' => [['method' => 'password', 'secret' => str_repeat('a', 256), 'secret_confirmation' => str_repeat('a', 256)], 'secret', null],
        'no method' => [['secret' => '1234', 'secret_confirmation' => '1234'], 'method', null],
        'PIN mismatch' => [['method' => 'pin', 'secret' => '1234', 'secret_confirmation' => '4321'], 'secret_confirmation', 'التأكيد مش زي اللي كتبته.'],
        'password mismatch' => [['method' => 'password', 'secret' => 'secret-one', 'secret_confirmation' => 'secret-two'], 'secret_confirmation', 'التأكيد مش زي اللي كتبته.'],
        'no confirmation' => [['method' => 'pin', 'secret' => '1234'], 'secret_confirmation', 'التأكيد مش زي اللي كتبته.'],
    ]);

    it('takes a password with a space at its start or end exactly as typed (TDR-009)', function () {
        $owner = ownAccountUser(Role::StudioOwner, ['username' => 'mahmoud']);

        actingAs($owner)
            ->put(route('account.login.update'), ['method' => 'password', 'secret' => ' my pass phrase ', 'secret_confirmation' => ' my pass phrase '])
            ->assertSessionHasNoErrors();

        auth()->logout();
        post(route('login.store'), ['username' => 'mahmoud', 'password' => ' my pass phrase ']);
        expect(auth()->user()?->is($owner))->toBeTrue();
    });

    it('never keeps a refused PIN or password in the session (TDR-009)', function () {
        actingAs(ownAccountUser(Role::StudioOwner))
            ->put(route('account.login.update'), ['method' => 'password', 'secret' => 'first-secret', 'secret_confirmation' => 'other-secret'])
            ->assertSessionHasErrors('secret_confirmation', errorBag: 'login');

        $session = (string) json_encode(session()->all());

        expect(session()->getOldInput())->toBe(['method' => 'password'])
            ->and($session)->not->toContain('first-secret')
            ->and($session)->not->toContain('other-secret');
    });

    it('logs the method only, never the secret, and broadcasts after commit (TDR-011)', function () {
        Event::fake([AccountLoginChanged::class]);
        $owner = withPassword(ownAccountUser(Role::StudioOwner));

        actingAs($owner)->put(route('account.login.update'), ['method' => 'pin', 'secret' => '9753', 'secret_confirmation' => '9753']);

        $row = Activity::query()->where('event', 'account.login_changed')->sole();

        expect($row->causer?->is($owner))->toBeTrue()
            ->and($row->subject?->is($owner))->toBeTrue()
            ->and($row->attribute_changes?->get('old'))->toBe(['method' => 'password'])
            ->and($row->attribute_changes?->get('attributes'))->toBe(['method' => 'pin'])
            ->and(Activity::query()->get()->toJson())->not->toContain('9753')
            ->and(ActivityGroup::forAction('account.login_changed'))->toBe(ActivityGroup::Accounts);

        Event::assertDispatched(AccountLoginChanged::class, fn (AccountLoginChanged $event) => $event->ids === [$owner->id]);
    });

    it('logs every save, also a new PIN with the same method', function () {
        $owner = ownAccountUser(Role::StudioOwner);

        actingAs($owner)->put(route('account.login.update'), ['method' => 'pin', 'secret' => '1111', 'secret_confirmation' => '1111']);

        $row = Activity::query()->where('event', 'account.login_changed')->sole();
        expect($row->attribute_changes?->get('old'))->toBe(['method' => 'pin'])
            ->and($row->attribute_changes?->get('attributes'))->toBe(['method' => 'pin']);
    });
});
