<?php

namespace App\Contracts\Repositories;

use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

/**
 * The roles in spatie's tables (TDR-010). Every write clears spatie's
 * permission cache, so the change applies on the next request (T-017).
 */
interface RoleRepositoryContract
{
    /**
     * Every role with its permissions and its accounts count (`users_count`),
     * oldest first: the built-in roles, then the roles created later.
     *
     * @return Collection<int, Role>
     */
    public function all(): Collection;

    /**
     * @throws ModelNotFoundException<Role>
     */
    public function find(int $id): Role;

    /**
     * The names of the roles that aren't the given built-in ones, oldest first.
     *
     * @param  list<string>  $builtInNames
     * @return list<string>
     */
    public function namesExcept(array $builtInNames): array;

    /**
     * The name of every role but the given one, oldest first.
     *
     * @return list<string>
     */
    public function namesOfOthers(?int $exceptId): array;

    public function create(string $name): Role;

    public function rename(Role $role, string $name): void;

    /**
     * @param  Collection<int, Permission>  $permissions
     */
    public function syncPermissions(Role $role, Collection $permissions): void;

    public function accountsCount(Role $role): int;

    public function delete(Role $role): void;
}
