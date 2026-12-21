<?php

namespace App\Http\Controllers;

use App\Contracts\Services\RoleServiceContract;
use App\Exceptions\RoleInUseException;
use App\Http\Requests\Roles\DeleteRoleRequest;
use App\Http\Requests\Roles\ListRolesRequest;
use App\Http\Requests\Roles\RenameRoleRequest;
use App\Http\Requests\Roles\StoreRoleRequest;
use App\Http\Requests\Roles\UpdateRolePermissionsRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The roles & permissions screen (PRD 03 D3-9, D3-37 – D3-40, D3-54 – D3-57;
 * T-017). Thin: the Form Requests validate and authorize, the service does
 * the work (architecture.md §6).
 */
class RoleController extends Controller
{
    public function __construct(
        private readonly RoleServiceContract $roles,
    ) {}

    public function index(ListRolesRequest $request): Response
    {
        return Inertia::render('roles/index', [
            'roles' => $this->roles->list(),
            'permissionGroups' => $request->permissionGroups(),
        ]);
    }

    public function store(StoreRoleRequest $request): RedirectResponse
    {
        $this->roles->create($request->toData());

        return back();
    }

    public function rename(RenameRoleRequest $request): RedirectResponse
    {
        $this->roles->rename($request->toData());

        return back();
    }

    public function updatePermissions(UpdateRolePermissionsRequest $request): RedirectResponse
    {
        $this->roles->updatePermissions($request->toData());

        return back();
    }

    public function destroy(DeleteRoleRequest $request): RedirectResponse
    {
        try {
            $this->roles->delete($request->roleId());
        } catch (RoleInUseException) {
            // The design disables «حذف» for a role with accounts; this covers
            // an account given the role meanwhile (D3-40).
            return back()->withErrors(['delete' => __('roles.screen.used')]);
        }

        return back();
    }
}
