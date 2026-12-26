<?php

namespace Database\Seeders;

use App\Enums\Permission;
use App\Enums\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission as PermissionModel;
use Spatie\Permission\Models\Role as RoleModel;
use Spatie\Permission\PermissionRegistrar;

/**
 * Seeds the built-in roles and PRD 03's permission table. Safe to run again on
 * a database in use: it creates what is missing and keeps the super admin's
 * changes to the studio owner and staff roles. Those two get their defaults
 * only when they are created, and later only the permissions created in the
 * same run. The super admin and "عميل" roles are fixed, so they always end
 * with exactly the table's permissions (PRD 03 D3-38, D3-59; TDR-010).
 */
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(PermissionRegistrar $registrar): void
    {
        $registrar->forgetCachedPermissions();

        // All or nothing: a run that stops halfway would leave roles and
        // permissions that the next run sees as existing and gives nothing.
        DB::transaction(function () use ($registrar): void {
            $createdPermissions = $this->createMissingPermissions();

            // The seeder runs without model events, so spatie can't clear its
            // permission cache by itself.
            $registrar->forgetCachedPermissions();

            foreach (Role::cases() as $role) {
                $this->seedRole($role, $createdPermissions);
            }
        });

        $registrar->forgetCachedPermissions();
    }

    /**
     * @return list<string> the names of the permissions created in this run
     */
    private function createMissingPermissions(): array
    {
        $created = [];

        foreach (Permission::cases() as $permission) {
            if (PermissionModel::findOrCreate($permission->value)->wasRecentlyCreated) {
                $created[] = $permission->value;
            }
        }

        return $created;
    }

    /**
     * @param  list<string>  $createdPermissions
     */
    private function seedRole(Role $role, array $createdPermissions): void
    {
        $defaults = array_map(fn (Permission $permission) => $permission->value, Permission::forRole($role));
        $roleModel = RoleModel::findOrCreate($role->value);

        if ($roleModel->wasRecentlyCreated || Role::isFixedName($role->value)) {
            $roleModel->syncPermissions($defaults);

            return;
        }

        $roleModel->givePermissionTo(array_values(array_intersect($defaults, $createdPermissions)));
    }
}
