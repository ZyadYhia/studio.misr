<?php

use App\Enums\ActivityGroup;
use App\Enums\Permission;
use App\Enums\Role;
use App\Events\Accounts\AccountRoleChanged;
use App\Events\RolesChanged;
use App\Models\User;
use App\Policies\RolePolicy;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Cache\CacheManager;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;
use Spatie\Permission\PermissionRegistrar;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\seed;

/*
 * The roles & permissions screen and the role choice on the accounts screen
 * (PRD 03 D3-2, D3-9, D3-37 – D3-40, D3-55 – D3-58; TDR-010, TDR-011,
 * TDR-018; T-017). The `roles` channel's authorisation is tested in
 * tests/Feature/Broadcasting/ChannelAuthorizationTest.php (T-007).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

/**
 * @param  array<string, mixed>  $attributes
 */
function roleUser(Role|string $role, array $attributes = []): User
{
    $user = User::factory()->create($attributes);
    $user->assignRole($role instanceof Role ? $role->value : $role);

    return $user;
}

/**
 * @param  list<Permission>  $permissions
 */
function laterRoleModel(string $name = 'مصوّر', array $permissions = []): RoleModel
{
    $role = RoleModel::query()->create(['name' => $name, 'guard_name' => 'web']);
    $role->syncPermissions(array_map(fn (Permission $permission): string => $permission->value, $permissions));

    return $role;
}

function builtIn(Role $role): RoleModel
{
    return RoleModel::query()->where('name', $role->value)->sole();
}

function superAdmin(): User
{
    return roleUser(Role::SuperAdmin);
}

describe('access', function () {
    it('opens the screen for the super admin only (D3-9)', function () {
        actingAs(superAdmin())->get(route('roles.index'))->assertOk();

        foreach ([Role::StudioOwner, Role::Staff] as $role) {
            actingAs(roleUser($role))->get(route('roles.index'))->assertForbidden();
        }
    });

    it('refuses every change to anyone but the super admin', function (Role $role) {
        $user = roleUser($role);
        $later = laterRoleModel();

        actingAs($user)->post(route('roles.store'), ['name' => 'مونتاج'])->assertForbidden();
        actingAs($user)->patch(route('roles.update', $later->id), ['name' => 'مونتاج'])->assertForbidden();
        actingAs($user)->put(route('roles.permissions.update', $later->id), ['permissions' => []])->assertForbidden();
        actingAs($user)->delete(route('roles.destroy', $later->id))->assertForbidden();

        expect(RoleModel::query()->where('name', 'مونتاج')->exists())->toBeFalse()
            ->and(RoleModel::query()->whereKey($later->id)->exists())->toBeTrue();
    })->with([Role::StudioOwner, Role::Staff]);

    it('checks permissions, never role names, in its policy (TDR-010)', function () {
        expect(RolePolicy::class)->not->toUse(Role::class);
    });
});

describe('the list', function () {
    it('lists the built-in roles first, then the later ones, with their accounts and permissions', function () {
        $later = laterRoleModel('مصوّر', [Permission::AddPhotoNumber, Permission::SearchAndCopy]);
        roleUser(Role::Staff);
        roleUser(Role::Staff, ['is_active' => false]);
        roleUser('مصوّر');

        actingAs(superAdmin())
            ->get(route('roles.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('roles/index')
                ->has('roles', 5)
                ->where('roles.0.name', 'super_admin')
                ->where('roles.0.fixed', true)
                ->where('roles.0.builtIn', true)
                ->where('roles.0.accountsCount', 1)
                ->where('roles.1.name', 'studio_owner')
                ->where('roles.1.fixed', false)
                ->where('roles.2.name', 'staff')
                ->where('roles.2.accountsCount', 2)
                ->where('roles.3.name', 'client')
                ->where('roles.3.fixed', true)
                ->where('roles.4', [
                    'id' => $later->id,
                    'name' => 'مصوّر',
                    'builtIn' => false,
                    'fixed' => false,
                    'accountsCount' => 1,
                    'permissions' => ['entries.search', 'photo_numbers.add'],
                ]));
    });

    it('offers only the 19 permissions of the design, in its three groups (D3-55)', function () {
        actingAs(superAdmin())
            ->get(route('roles.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('permissionGroups', 3)
                ->where('permissionGroups.0.group', 'daily_work')
                ->where('permissionGroups.0.permissions', [
                    'entries.create', 'photo_numbers.add', 'photo_numbers.correct_own_recent', 'photo_numbers.correct_any',
                    'entries.search', 'entries.see_mobile', 'entries.mark_printed', 'entries.edit_recent', 'entries.edit_any',
                    'tablet.log_in',
                ])
                ->where('permissionGroups.1.group', 'management')
                ->where('permissionGroups.1.permissions', [
                    'reports.printing.view', 'settings.manage', 'accounts.staff.manage', 'accounts.owner.create',
                    'accounts.client.create', 'activity_log.view', 'backups.status',
                ])
                ->where('permissionGroups.2.group', 'own_account')
                ->where('permissionGroups.2.permissions', ['own_account.login_method', 'own_account.profile']));

        expect(Permission::assignable())->toHaveCount(19);
        expect(Permission::assignable())
            ->not->toContain(Permission::ManageOwnerAccountStatus, Permission::ManageRoles, Permission::AssignRoles, Permission::ChangeSystemCore, Permission::ViewMonitoring);
    });
});

describe('creating a role', function () {
    it('creates a role with no permissions, logs it and tells open screens (D3-37, D3-58)', function () {
        Event::fake([RolesChanged::class]);
        $admin = superAdmin();

        actingAs($admin)->post(route('roles.store'), ['name' => '  مونتاج  '])->assertRedirect();

        $role = RoleModel::findByName('مونتاج');
        expect($role->permissions)->toBeEmpty();

        $activity = Activity::query()->where('event', 'role.created')->sole();
        expect($activity->causer_id)->toBe($admin->id)
            ->and($activity->subject_id)->toBe($role->id)
            ->and($activity->attribute_changes?->get('attributes'))->toBe(['name' => 'مونتاج', 'permissions' => []]);

        Event::assertDispatched(RolesChanged::class, fn (RolesChanged $event) => $event->ids === [$role->id]
            && $event->broadcastAs() === 'roles.changed');
    });

    it('validates the name (D3-57)', function (string $name, string $message) {
        laterRoleModel('مصوّر');
        laterRoleModel('Photographer');
        laterRoleModel('équipe');

        actingAs(superAdmin())
            ->post(route('roles.store'), ['name' => $name])
            ->assertSessionHasErrors(['name' => $message]);
    })->with([
        'empty' => ['  ', 'اكتب اسم الدور.'],
        'taken' => ['مصوّر', 'فيه دور بالاسم ده.'],
        'a built-in key' => ['staff', 'فيه دور بالاسم ده.'],
        'a built-in Arabic label' => ['موظف', 'فيه دور بالاسم ده.'],
        'a built-in English label' => ['Studio owner', 'فيه دور بالاسم ده.'],
        'taken in another letter case' => ['PHOTOGRAPHER', 'فيه دور بالاسم ده.'],
        'taken in another letter case, accented' => ['ÉQUIPE', 'فيه دور بالاسم ده.'],
        'a built-in key in another letter case' => ['Super_Admin', 'فيه دور بالاسم ده.'],
        'a built-in English label in another letter case' => ['STAFF', 'فيه دور بالاسم ده.'],
        'too long' => [str_repeat('م', 256), 'الاسم طويل أوي.'],
    ]);

    it('saves the name as typed, trimmed only (D3-57)', function () {
        actingAs(superAdmin())->post(route('roles.store'), ['name' => '  Photo EDITOR '])->assertSessionHasNoErrors();

        expect(RoleModel::query()->where('name', 'Photo EDITOR')->exists())->toBeTrue();
    });

    it('refuses a name that is not text', function () {
        actingAs(superAdmin())->post(route('roles.store'), ['name' => ['Staff']])->assertSessionHasErrors('name');
    });
});

describe('changing permissions', function () {
    it('changes the studio owner, staff and later roles\' permissions and logs old and new (D3-38)', function (string $name) {
        Event::fake([RolesChanged::class]);
        $role = RoleModel::findByName($name === 'later' ? laterRoleModel('مصوّر', [Permission::SearchAndCopy])->name : $name);
        $old = $role->permissions->pluck('name')->sort()->values()->all();

        actingAs(superAdmin())
            ->put(route('roles.permissions.update', $role->id), ['permissions' => ['settings.manage', 'entries.create']])
            ->assertRedirect();

        expect($role->fresh()?->permissions->pluck('name')->sort()->values()->all())->toBe(['entries.create', 'settings.manage']);

        $activity = Activity::query()->where('event', 'role.permissions_changed')->sole();
        expect($activity->attribute_changes?->get('old'))->toBe(['permissions' => $old])
            ->and($activity->attribute_changes?->get('attributes'))->toBe(['permissions' => ['entries.create', 'settings.manage']]);

        Event::assertDispatched(RolesChanged::class, fn (RolesChanged $event) => $event->ids === [$role->id]);
    })->with(['studio_owner', 'staff', 'later']);

    it('never changes the super admin or "عميل" roles (D3-38)', function (Role $fixed) {
        $role = builtIn($fixed);
        $before = $role->permissions->pluck('name')->sort()->values()->all();

        actingAs(superAdmin())
            ->put(route('roles.permissions.update', $role->id), ['permissions' => []])
            ->assertForbidden();

        expect($role->fresh()?->permissions->pluck('name')->sort()->values()->all())->toBe($before)
            ->and(Activity::query()->where('event', 'role.permissions_changed')->exists())->toBeFalse();
    })->with([Role::SuperAdmin, Role::Client]);

    it('refuses the super-admin-only permissions and unknown ones (D3-55, D3-7)', function (string $permission) {
        $role = laterRoleModel();

        actingAs(superAdmin())
            ->put(route('roles.permissions.update', $role->id), ['permissions' => [$permission]])
            ->assertSessionHasErrors('permissions.0');

        expect($role->fresh()?->permissions)->toBeEmpty();
    })->with(['roles.manage', 'roles.assign', 'accounts.owner.status', 'system.core', 'system.monitoring', 'entries.delete']);

    it('writes nothing when the permissions are the same', function () {
        $role = laterRoleModel('مصوّر', [Permission::SearchAndCopy]);

        actingAs(superAdmin())
            ->put(route('roles.permissions.update', $role->id), ['permissions' => ['entries.search']])
            ->assertRedirect();

        expect(Activity::query()->where('event', 'role.permissions_changed')->exists())->toBeFalse();
    });

    it('applies on the next request: the permission cache is cleared (step 8)', function () {
        $role = laterRoleModel();
        $photographer = roleUser('مصوّر');

        // Warm spatie's cache with the role's empty permissions.
        actingAs($photographer)->get(route('photo-number-prefixes.index'))->assertForbidden();

        actingAs(superAdmin())
            ->put(route('roles.permissions.update', $role->id), ['permissions' => ['settings.manage']])
            ->assertRedirect();

        actingAs($photographer->fresh() ?? $photographer)->get(route('photo-number-prefixes.index'))->assertOk();
        actingAs($photographer->fresh() ?? $photographer)->get(route('accounts.index'))->assertForbidden();
    });

    it('clears spatie\'s cache after every change', function () {
        $registrar = Mockery::mock(PermissionRegistrar::class.'[forgetCachedPermissions]', [app(CacheManager::class)]);
        $registrar->shouldReceive('forgetCachedPermissions')->atLeast()->times(4)->passthru();
        app()->instance(PermissionRegistrar::class, $registrar);

        $admin = superAdmin();
        actingAs($admin)->post(route('roles.store'), ['name' => 'مونتاج']);
        $role = RoleModel::findByName('مونتاج');
        actingAs($admin)->put(route('roles.permissions.update', $role->id), ['permissions' => ['entries.search']]);
        actingAs($admin)->patch(route('roles.update', $role->id), ['name' => 'مونتاج 2']);
        actingAs($admin)->delete(route('roles.destroy', $role->id));
    });
});

describe('renaming and removing', function () {
    it('renames a later role, logs it and tells open screens (D3-40)', function () {
        Event::fake([RolesChanged::class]);
        $role = laterRoleModel('مصور');
        roleUser('مصور');

        actingAs(superAdmin())->patch(route('roles.update', $role->id), ['name' => 'مصوّر'])->assertRedirect();

        expect($role->fresh()?->name)->toBe('مصوّر');

        $activity = Activity::query()->where('event', 'role.renamed')->sole();
        expect($activity->attribute_changes?->get('old'))->toBe(['name' => 'مصور'])
            ->and($activity->attribute_changes?->get('attributes'))->toBe(['name' => 'مصوّر']);

        Event::assertDispatched(RolesChanged::class);
    });

    it('keeps a renamed role\'s name unique', function () {
        laterRoleModel('مونتاج');
        $role = laterRoleModel('مصوّر');

        actingAs(superAdmin())
            ->patch(route('roles.update', $role->id), ['name' => 'مونتاج'])
            ->assertSessionHasErrors(['name' => 'فيه دور بالاسم ده.']);

        actingAs(superAdmin())->patch(route('roles.update', $role->id), ['name' => 'مصوّر'])->assertSessionHasNoErrors();
    });

    it('refuses a new name that differs only in letter case (D3-57)', function (string $name) {
        laterRoleModel('équipe');
        $role = laterRoleModel('Photographer');

        actingAs(superAdmin())
            ->patch(route('roles.update', $role->id), ['name' => $name])
            ->assertSessionHasErrors(['name' => 'فيه دور بالاسم ده.']);

        expect($role->fresh()?->name)->toBe('Photographer');
    })->with(['another role' => 'ÉQUIPE', 'a built-in label' => 'STAFF']);

    it('changes only the letter case of a role\'s own name (D3-57)', function () {
        $role = laterRoleModel('photographer');

        actingAs(superAdmin())
            ->patch(route('roles.update', $role->id), ['name' => 'Photographer'])
            ->assertSessionHasNoErrors();

        expect($role->fresh()?->name)->toBe('Photographer');
    });

    it('removes a later role no account has, and logs its name and permissions (D3-40)', function () {
        Event::fake([RolesChanged::class]);
        $role = laterRoleModel('مصوّر', [Permission::SearchAndCopy]);

        actingAs(superAdmin())->delete(route('roles.destroy', $role->id))->assertRedirect();

        expect(RoleModel::query()->whereKey($role->id)->exists())->toBeFalse();

        $activity = Activity::query()->where('event', 'role.deleted')->sole();
        expect($activity->attribute_changes?->get('old'))->toBe(['name' => 'مصوّر', 'permissions' => ['entries.search']]);

        Event::assertDispatched(RolesChanged::class, fn (RolesChanged $event) => $event->ids === [$role->id]);
    });

    it('refuses to remove a role an account has, even a disabled one (D3-40)', function () {
        $role = laterRoleModel();
        roleUser('مصوّر', ['is_active' => false]);

        actingAs(superAdmin())
            ->delete(route('roles.destroy', $role->id))
            ->assertSessionHasErrors(['delete' => 'مينفعش تحذف دور عليه حسابات']);

        expect(RoleModel::query()->whereKey($role->id)->exists())->toBeTrue()
            ->and(Activity::query()->where('event', 'role.deleted')->exists())->toBeFalse();
    });

    it('never renames or removes a built-in role (D3-40)', function (Role $role) {
        $model = builtIn($role);

        actingAs(superAdmin())->patch(route('roles.update', $model->id), ['name' => 'جديد'])->assertForbidden();
        actingAs(superAdmin())->delete(route('roles.destroy', $model->id))->assertForbidden();

        expect($model->fresh()?->name)->toBe($role->value);
    })->with(Role::cases());

    it('has no way to delete entries (D3-7, PRD 00 D12)', function () {
        $routes = collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route) => in_array('DELETE', $route->methods(), true))
            ->map(fn ($route) => $route->uri())
            ->values()
            ->all();

        expect($routes)->each->not->toContain('entries');
        expect(array_map(fn (Permission $permission): string => $permission->value, Permission::cases()))
            ->each->not->toContain('delete');
    });
});

describe('the role choice on the accounts screen', function () {
    it('lets the super admin change an account\'s role, logged and told to open screens (D3-39)', function () {
        Event::fake([AccountRoleChanged::class]);
        laterRoleModel();
        $staff = roleUser(Role::Staff);

        actingAs(superAdmin())
            ->put(route('accounts.role.update', $staff->id), ['role' => 'مصوّر'])
            ->assertRedirect();

        expect($staff->fresh()?->getRoleNames()->all())->toBe(['مصوّر']);

        $activity = Activity::query()->where('event', 'account.role_changed')->sole();
        expect($activity->subject_id)->toBe($staff->id)
            ->and($activity->attribute_changes?->get('old'))->toBe(['role' => 'staff'])
            ->and($activity->attribute_changes?->get('attributes'))->toBe(['role' => 'مصوّر']);

        Event::assertDispatched(AccountRoleChanged::class, fn (AccountRoleChanged $event) => $event->ids === [$staff->id]
            && $event->broadcastAs() === 'account.role_changed');
    });

    it('moves a PIN owner to staff, and refuses a password owner until reset (D3-56)', function () {
        $pinOwner = roleUser(Role::StudioOwner, ['pin' => '1234', 'password' => null]);
        $passwordOwner = roleUser(Role::StudioOwner, ['pin' => null, 'password' => 'a-long-password']);

        actingAs(superAdmin())->put(route('accounts.role.update', $pinOwner->id), ['role' => 'staff'])->assertSessionHasNoErrors();
        expect($pinOwner->fresh()?->hasRole(Role::Staff))->toBeTrue();

        actingAs(superAdmin())
            ->put(route('accounts.role.update', $passwordOwner->id), ['role' => 'staff'])
            ->assertSessionHasErrorsIn('role', ['role' => 'الحساب ده بيدخل بكلمة مرور. اعمل له رقم سري الأول.']);
        expect($passwordOwner->fresh()?->hasRole(Role::StudioOwner))->toBeTrue();
    });

    it('never changes super admin or "عميل" accounts, nor gives those roles (D3-49, D3-56)', function () {
        $other = roleUser(Role::SuperAdmin);
        $client = roleUser(Role::Client);
        $staff = roleUser(Role::Staff);

        actingAs(superAdmin())->put(route('accounts.role.update', $other->id), ['role' => 'staff'])->assertForbidden();
        actingAs(superAdmin())->put(route('accounts.role.update', $client->id), ['role' => 'staff'])->assertForbidden();

        foreach (['super_admin', 'client', 'nobody'] as $role) {
            actingAs(superAdmin())
                ->put(route('accounts.role.update', $staff->id), ['role' => $role])
                ->assertSessionHasErrorsIn('role', 'role');
        }

        expect($staff->fresh()?->hasRole(Role::Staff))->toBeTrue();
    });

    it('is the super admin\'s only: the owner can\'t change roles (D3-39)', function () {
        $staff = roleUser(Role::Staff);

        actingAs(roleUser(Role::StudioOwner))
            ->put(route('accounts.role.update', $staff->id), ['role' => 'studio_owner'])
            ->assertForbidden();

        expect($staff->fresh()?->hasRole(Role::Staff))->toBeTrue();
    });

    it('lets the super admin create an account with a later role, with a PIN (D3-39, D3-48)', function () {
        laterRoleModel();

        actingAs(superAdmin())
            ->post(route('accounts.store'), ['name' => 'عمرو صلاح', 'username' => 'amr', 'role' => 'مصوّر', 'method' => 'pin', 'secret' => '1234'])
            ->assertSessionHasNoErrors();

        expect(User::query()->where('username', 'amr')->sole()->getRoleNames()->all())->toBe(['مصوّر']);
    });

    it('gives the super admin the role choices and the later roles; not the owner', function () {
        laterRoleModel();

        actingAs(superAdmin())
            ->get(route('accounts.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('abilities.changeRoles', true)
                ->where('laterRoles', ['مصوّر']));

        actingAs(roleUser(Role::StudioOwner))
            ->get(route('accounts.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('abilities.changeRoles', false)
                ->where('laterRoles', []));
    });
});

describe('the activity history', function () {
    it('puts role actions in the roles group and account role changes in accounts (D3-51)', function () {
        foreach (['role.created', 'role.permissions_changed', 'role.renamed', 'role.deleted'] as $action) {
            expect(ActivityGroup::forAction($action))->toBe(ActivityGroup::RolesAndPermissions);
        }

        expect(ActivityGroup::forAction('account.role_changed'))->toBe(ActivityGroup::Accounts);
    });

    it('shows the role\'s name as the subject, also once it is deleted (D3-53)', function () {
        $admin = superAdmin();
        actingAs($admin)->post(route('roles.store'), ['name' => 'مونتاج']);
        $role = RoleModel::findByName('مونتاج');
        actingAs($admin)->put(route('roles.permissions.update', builtIn(Role::Staff)->id), ['permissions' => ['entries.create']]);
        actingAs($admin)->delete(route('roles.destroy', $role->id));

        actingAs($admin)
            ->get(route('activity.index', ['group' => 'roles_and_permissions', 'sort' => 'oldest']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('activities.rows', 3)
                ->where('activities.rows.0.action', 'role.created')
                ->where('activities.rows.0.group', 'roles_and_permissions')
                ->where('activities.rows.0.subjectRole', 'مونتاج')
                ->where('activities.rows.1.subjectRole', 'staff')
                ->where('activities.rows.1.changes.0.field', 'permissions')
                ->where('activities.rows.1.changes.0.new', '["entries.create"]')
                ->where('activities.rows.2.action', 'role.deleted')
                ->where('activities.rows.2.subjectRole', 'مونتاج'));
    });
});
