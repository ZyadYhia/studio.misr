<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\CreateRoleData;
use App\DataTransferObjects\Input\RenameRoleData;
use App\DataTransferObjects\Input\UpdateRolePermissionsData;
use App\DataTransferObjects\Output\RoleData;
use App\Exceptions\RoleInUseException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use LogicException;
use Spatie\Permission\Models\Role;

/**
 * The roles screen (PRD 03 D3-2, D3-9, D3-37 – D3-40, D3-54 – D3-57;
 * TDR-010, T-017). Who may do this is checked before, in the Form Requests.
 * Every change is logged, clears spatie's permission cache and is broadcast
 * on the `roles` channel (TDR-011, TDR-018).
 */
interface RoleServiceContract
{
    /**
     * Every role: the built-in ones first, then the roles created later.
     *
     * @return list<RoleData>
     */
    public function list(): array;

    /**
     * The names of the roles created later, oldest first (D3-39).
     *
     * @return list<string>
     */
    public function laterRoleNames(): array;

    public function create(CreateRoleData $data): void;

    /**
     * @throws LogicException for the super admin and "عميل" roles (D3-38).
     * @throws ModelNotFoundException<Role>
     */
    public function updatePermissions(UpdateRolePermissionsData $data): void;

    /**
     * @throws LogicException for a built-in role (D3-40).
     * @throws ModelNotFoundException<Role>
     */
    public function rename(RenameRoleData $data): void;

    /**
     * @throws RoleInUseException when an account has the role (D3-40).
     * @throws LogicException for a built-in role (D3-40).
     * @throws ModelNotFoundException<Role>
     */
    public function delete(int $roleId): void;
}
