<?php

namespace App\Http\Requests\Roles;

use App\DataTransferObjects\Output\PermissionGroupData;
use App\Enums\Permission;
use App\Enums\PermissionGroup;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Spatie\Permission\Models\Role;

/**
 * The roles screen: super admin only (PRD 03 D3-9).
 */
class ListRolesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Role::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    /**
     * The permission checklist: the 19 permissions a role can be given, in the
     * design's three groups (D3-55).
     *
     * @return list<PermissionGroupData>
     */
    public function permissionGroups(): array
    {
        return array_map(
            fn (PermissionGroup $group): PermissionGroupData => new PermissionGroupData(
                group: $group,
                permissions: array_values(array_filter(
                    Permission::assignable(),
                    fn (Permission $permission): bool => $permission->group() === $group,
                )),
            ),
            PermissionGroup::cases(),
        );
    }
}
