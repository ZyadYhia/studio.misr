<?php

namespace App\Services;

use App\Contracts\Repositories\PermissionRepositoryContract;
use App\Contracts\Repositories\RoleRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\RoleServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\CreateRoleData;
use App\DataTransferObjects\Input\RenameRoleData;
use App\DataTransferObjects\Input\UpdateRolePermissionsData;
use App\DataTransferObjects\Output\RoleData;
use App\Enums\Role as BuiltInRole;
use App\Events\RolesChanged;
use App\Exceptions\RoleInUseException;
use App\Services\Concerns\RunsInTransactions;
use LogicException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

/**
 * Roles are combinations of the permissions seeded from PRD 03's table; no
 * permission is created here (D3-37). The built-in roles are told apart by
 * name (TDR-010, fifth exception): they can't be renamed or removed, and the
 * super admin and "عميل" roles' permissions never change (D3-38, D3-40).
 */
class RoleService implements RoleServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly RoleRepositoryContract $roles,
        private readonly PermissionRepositoryContract $permissions,
        private readonly ActivityLogServiceContract $activityLog,
    ) {}

    public function list(): array
    {
        $roles = $this->roles->all();
        $order = array_flip(self::builtInNames());

        return array_values($roles
            ->sortBy(fn (Role $role): int => $order[$role->name] ?? count($order) + self::id($role))
            ->map(fn (Role $role): RoleData => new RoleData(
                id: self::id($role),
                name: $role->name,
                builtIn: self::isBuiltIn($role),
                fixed: self::isFixed($role),
                accountsCount: self::accountsCount($role),
                permissions: $this->permissionNames($role),
            ))
            ->all());
    }

    public function laterRoleNames(): array
    {
        return $this->roles->namesExcept(self::builtInNames());
    }

    public function create(CreateRoleData $data): void
    {
        $this->transaction(function () use ($data): void {
            $role = $this->roles->create($data->name);

            $this->activityLog->record(new ActivityData(
                action: 'role.created',
                subject: $role,
                new: ['name' => $role->name, 'permissions' => []],
            ));

            $this->broadcastAfterCommit(new RolesChanged([self::id($role)]));
        });
    }

    public function updatePermissions(UpdateRolePermissionsData $data): void
    {
        $this->transaction(function () use ($data): void {
            $role = $this->roles->find($data->roleId);

            if (self::isFixed($role)) {
                throw new LogicException("The [{$role->name}] role's permissions can't be changed.");
            }

            $old = $this->permissionNames($role);
            $permissions = $this->permissions->findByNames($data->permissions);
            $new = array_values($permissions->map(fn (Permission $permission): string => $permission->name)->all());

            if ($old === $new) {
                return;
            }

            $this->roles->syncPermissions($role, $permissions);

            $this->activityLog->record(new ActivityData(
                action: 'role.permissions_changed',
                subject: $role,
                old: ['permissions' => $old],
                new: ['permissions' => $new],
            ));

            $this->broadcastAfterCommit(new RolesChanged([self::id($role)]));
        });
    }

    public function rename(RenameRoleData $data): void
    {
        $this->transaction(function () use ($data): void {
            $role = $this->laterRole($data->roleId);
            $old = $role->name;

            if ($old === $data->name) {
                return;
            }

            $this->roles->rename($role, $data->name);

            $this->activityLog->record(new ActivityData(
                action: 'role.renamed',
                subject: $role,
                old: ['name' => $old],
                new: ['name' => $data->name],
            ));

            $this->broadcastAfterCommit(new RolesChanged([self::id($role)]));
        });
    }

    public function delete(int $roleId): void
    {
        $this->transaction(function () use ($roleId): void {
            $role = $this->laterRole($roleId);

            if ($this->roles->accountsCount($role) > 0) {
                throw new RoleInUseException;
            }

            $permissions = $this->permissionNames($role);
            $this->roles->delete($role);

            $this->activityLog->record(new ActivityData(
                action: 'role.deleted',
                subject: $role,
                old: ['name' => $role->name, 'permissions' => $permissions],
            ));

            $this->broadcastAfterCommit(new RolesChanged([self::id($role)]));
        });
    }

    private function laterRole(int $roleId): Role
    {
        $role = $this->roles->find($roleId);

        if (self::isBuiltIn($role)) {
            throw new LogicException("The built-in [{$role->name}] role can't be renamed or removed.");
        }

        return $role;
    }

    /**
     * The role's permission names, in name order.
     *
     * @return list<string>
     */
    private function permissionNames(Role $role): array
    {
        return array_values($role->permissions
            ->map(fn (Permission $permission): string => $permission->name)
            ->sort()
            ->values()
            ->all());
    }

    /**
     * Role IDs are integers (TDR-006); spatie types them as int|string.
     */
    private static function id(Role $role): int
    {
        return (int) $role->id;
    }

    /**
     * The `users_count` the repository loads with every role.
     */
    private static function accountsCount(Role $role): int
    {
        $count = $role->getAttribute('users_count');

        return is_int($count) ? $count : 0;
    }

    /**
     * @return list<string>
     */
    private static function builtInNames(): array
    {
        return array_map(fn (BuiltInRole $role): string => $role->value, BuiltInRole::cases());
    }

    private static function isBuiltIn(Role $role): bool
    {
        return BuiltInRole::tryFrom($role->name) !== null;
    }

    private static function isFixed(Role $role): bool
    {
        return in_array(BuiltInRole::tryFrom($role->name), [BuiltInRole::SuperAdmin, BuiltInRole::Client], true);
    }
}
