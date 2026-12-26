<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Gate;
use Spatie\Permission\Models\Permission as PermissionModel;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\assertDatabaseCount;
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

it('gives the super admin role every permission when it is first created', function () {
    expect(RoleModel::findByName('super_admin')->permissions->pluck('name')->all())
        ->toEqualCanonicalizing(array_column(Permission::cases(), 'value'));
});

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

/**
 * @return list<string>
 */
function storedPermissionsOf(string $role): array
{
    return array_values(
        RoleModel::findByName($role)->permissions->map(fn (PermissionModel $permission): string => $permission->name)->all(),
    );
}

it('keeps the changes made to the studio owner and staff roles when seeding again', function (string $role, string $removed, string $added) {
    RoleModel::findByName($role)->revokePermissionTo($removed)->givePermissionTo($added);

    // The whole `php artisan db:seed`, which also runs without model events.
    config([
        'auth.first_accounts.super_admin' => ['name' => 'Super Admin', 'username' => 'super-admin', 'password' => 'first-password'],
        'auth.first_accounts.client' => ['username' => 'tablet', 'pin' => '4821'],
    ]);
    seed();

    expect(storedPermissionsOf($role))->toEqualCanonicalizing([
        ...array_diff(prd03PermissionTable()[$role], [$removed]),
        $added,
    ]);
    // Seeding is not a user action, so it is not logged (TDR-011).
    assertDatabaseCount('activity_log', 0);
})->with([
    'staff' => ['staff', 'entries.search', 'reports.printing.view'],
    // The table gives the studio owner every permission a role can be given
    // (D3-55), so the added one is only here to test the seeder.
    'studio owner' => ['studio_owner', 'reports.printing.view', 'system.monitoring'],
]);

it('gives a permission created in this run to the roles of the table and changes nothing else', function () {
    RoleModel::findByName('staff')->revokePermissionTo('entries.search')->givePermissionTo('reports.printing.view');
    RoleModel::findByName('studio_owner')->revokePermissionTo('settings.manage');
    PermissionModel::findByName('entries.mark_printed')->delete();
    PermissionModel::findByName('backups.status')->delete();

    seed(RolesAndPermissionsSeeder::class);

    expect(storedPermissionsOf('staff'))->toEqualCanonicalizing([
        // Staff get «entries.mark_printed» back, and not «backups.status».
        ...array_diff(prd03PermissionTable()['staff'], ['entries.search']),
        'reports.printing.view',
    ])
        ->and(storedPermissionsOf('studio_owner'))
        ->toEqualCanonicalizing([...array_diff(prd03PermissionTable()['studio_owner'], ['settings.manage'])])
        ->and(storedPermissionsOf('client'))->toEqualCanonicalizing(prd03PermissionTable()['client'])
        ->and(userWithRole(Role::Staff)->can('entries.mark_printed'))->toBeTrue();
});

it('always gives the super admin and عميل roles exactly the permissions of the table', function () {
    RoleModel::findByName('super_admin')->revokePermissionTo('roles.manage');
    RoleModel::findByName('client')->revokePermissionTo('entries.create')->givePermissionTo('entries.search');

    seed(RolesAndPermissionsSeeder::class);

    expect(storedPermissionsOf('super_admin'))
        ->toEqualCanonicalizing(array_column(Permission::cases(), 'value'))
        ->and(storedPermissionsOf('client'))->toEqualCanonicalizing(prd03PermissionTable()['client']);
});

it('does not change a role created later', function () {
    RoleModel::create(['name' => 'مصور'])->givePermissionTo('entries.search');
    PermissionModel::findByName('entries.mark_printed')->delete();

    seed(RolesAndPermissionsSeeder::class);

    expect(storedPermissionsOf('مصور'))->toBe(['entries.search']);
});

it('saves nothing when it stops halfway, so the next run still gives the defaults', function () {
    RoleModel::query()->delete();
    PermissionModel::query()->delete();

    // Fails the first time the staff role is created, and only then.
    $failOnce = collect(['staff']);
    RoleModel::creating(function (RoleModel $role) use ($failOnce): void {
        if ($failOnce->contains($role->name)) {
            $failOnce->pop();

            throw new RuntimeException('Stopped halfway.');
        }
    });

    expect(fn () => seed(RolesAndPermissionsSeeder::class))->toThrow(RuntimeException::class, 'Stopped halfway.')
        ->and(RoleModel::query()->count())->toBe(0)
        ->and(PermissionModel::query()->count())->toBe(0);

    seed(RolesAndPermissionsSeeder::class);

    expect(storedPermissionsOf('studio_owner'))->toEqualCanonicalizing(prd03PermissionTable()['studio_owner'])
        ->and(storedPermissionsOf('staff'))->toEqualCanonicalizing(prd03PermissionTable()['staff']);
});
