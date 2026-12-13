<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Gate;
use Spatie\Permission\Models\Permission as PermissionModel;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\seed;

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

function userWithRole(Role $role): User
{
    return User::factory()->create()->assignRole($role);
}

/**
 * PRD 03 §2, column by column. Super admin has every permission.
 *
 * @return array<string, list<string>>
 */
function prd03PermissionTable(): array
{
    $staff = [
        'entries.create', 'photo_numbers.add', 'photo_numbers.correct_own_recent', 'entries.search',
        'entries.see_mobile', 'entries.mark_printed', 'entries.edit_recent', 'own_account.profile', 'tablet.log_in',
    ];

    return [
        'staff' => $staff,
        'studio_owner' => [
            ...$staff,
            'photo_numbers.correct_any', 'entries.edit_any', 'reports.printing.view', 'settings.manage',
            'accounts.staff.manage', 'accounts.owner.create', 'accounts.client.create', 'own_account.login_method',
            'activity_log.view', 'backups.status',
        ],
        'client' => ['entries.create'],
    ];
}

it('creates the four built-in roles', function () {
    expect(RoleModel::query()->pluck('name')->all())
        ->toEqualCanonicalizing(['super_admin', 'studio_owner', 'staff', 'client']);
});

it('gives each role exactly the permissions in PRD 03', function (string $role) {
    $permissions = RoleModel::findByName($role)->permissions->pluck('name')->all();

    expect($permissions)->toEqualCanonicalizing(prd03PermissionTable()[$role]);
})->with(['studio_owner', 'staff', 'client']);

it('lets staff and عميل do only what PRD 03 allows', function (Role $role) {
    $user = userWithRole($role);
    $allowed = prd03PermissionTable()[$role->value];

    foreach (Permission::cases() as $permission) {
        expect($user->can($permission->value))->toBe(in_array($permission->value, $allowed, true), $permission->value);
    }
})->with([Role::Staff, Role::Client]);

it('lets the super admin pass every check, even ones no role has', function () {
    $superAdmin = userWithRole(Role::SuperAdmin);

    expect($superAdmin->can('roles.manage'))->toBeTrue()
        ->and($superAdmin->can('a-permission-that-does-not-exist'))->toBeTrue()
        ->and(Gate::forUser($superAdmin)->allows('viewAny', PhotoNumberPrefix::class))->toBeTrue();
});

it('lets nobody else pass a check nobody was given', function (Role $role) {
    expect(userWithRole($role)->can('a-permission-that-does-not-exist'))->toBeFalse();
})->with([Role::StudioOwner, Role::Staff, Role::Client]);

it('can be run again without duplicating anything', function () {
    seed(RolesAndPermissionsSeeder::class);

    expect(RoleModel::query()->count())->toBe(4)
        ->and(PermissionModel::query()->count())->toBe(count(Permission::cases()));
});
