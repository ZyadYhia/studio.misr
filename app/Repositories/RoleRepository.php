<?php

namespace App\Repositories;

use App\Contracts\Repositories\RoleRepositoryContract;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleRepository implements RoleRepositoryContract
{
    public function __construct(
        private readonly PermissionRegistrar $registrar,
    ) {}

    public function all(): Collection
    {
        return Role::query()
            ->with('permissions')
            ->withCount('users')
            ->orderBy('id')
            ->get()
            ->toBase();
    }

    public function find(int $id): Role
    {
        return Role::query()->findOrFail($id);
    }

    public function namesExcept(array $builtInNames): array
    {
        return array_values(Role::query()
            ->whereNotIn('name', $builtInNames)
            ->orderBy('id')
            ->get()
            ->map(fn (Role $role): string => $role->name)
            ->all());
    }

    public function namesOfOthers(?int $exceptId): array
    {
        return array_values(Role::query()
            ->when($exceptId !== null, fn (Builder $query) => $query->whereKeyNot($exceptId))
            ->orderBy('id')
            ->get()
            ->map(fn (Role $role): string => $role->name)
            ->all());
    }

    public function create(string $name): Role
    {
        $role = Role::query()->create(['name' => $name, 'guard_name' => 'web']);
        $this->registrar->forgetCachedPermissions();

        return $role;
    }

    public function rename(Role $role, string $name): void
    {
        $role->update(['name' => $name]);
        $this->registrar->forgetCachedPermissions();
    }

    public function syncPermissions(Role $role, Collection $permissions): void
    {
        $role->syncPermissions($permissions);
        $this->registrar->forgetCachedPermissions();
    }

    public function accountsCount(Role $role): int
    {
        return $role->users()->count();
    }

    public function delete(Role $role): void
    {
        $role->delete();
        $this->registrar->forgetCachedPermissions();
    }
}
