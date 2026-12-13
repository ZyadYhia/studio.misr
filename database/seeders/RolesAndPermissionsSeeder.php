<?php

namespace Database\Seeders;

use App\Enums\Permission;
use App\Enums\Role;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission as PermissionModel;
use Spatie\Permission\Models\Role as RoleModel;
use Spatie\Permission\PermissionRegistrar;

/**
 * Seeds the built-in roles and PRD 03's permission table. Safe to run again:
 * it creates what is missing and resets the built-in roles' permissions.
 */
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(PermissionRegistrar $registrar): void
    {
        $registrar->forgetCachedPermissions();

        foreach (Permission::cases() as $permission) {
            PermissionModel::findOrCreate($permission->value);
        }

        // The seeder runs without model events, so spatie can't clear its
        // permission cache by itself.
        $registrar->forgetCachedPermissions();

        foreach (Role::cases() as $role) {
            RoleModel::findOrCreate($role->value)->syncPermissions(
                array_map(fn (Permission $permission) => $permission->value, Permission::forRole($role)),
            );
        }

        $registrar->forgetCachedPermissions();
    }
}
