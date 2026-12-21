<?php

namespace App\Http\Requests\Roles;

use App\DataTransferObjects\Input\UpdateRolePermissionsData;
use App\Enums\Permission;
use App\Http\Requests\Roles\Concerns\ChangesRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

/**
 * A role's permissions: the studio owner, staff and later roles; never the
 * super admin or "عميل" roles (PRD 03 D3-38). Only the 19 assignable
 * permissions can be given (D3-55).
 */
class UpdateRolePermissionsRequest extends FormRequest
{
    use ChangesRole;

    public function authorize(): bool
    {
        return ! $this->roleIsFixed() && ($this->user()?->can('update', Role::class) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'permissions' => ['present', 'array'],
            'permissions.*' => [
                'string',
                'distinct',
                Rule::in(array_map(fn (Permission $permission): string => $permission->value, Permission::assignable())),
            ],
        ];
    }

    public function toData(): UpdateRolePermissionsData
    {
        /** @var list<string> $permissions */
        $permissions = array_values($this->array('permissions'));

        return new UpdateRolePermissionsData(
            roleId: $this->roleId(),
            permissions: $permissions,
        );
    }
}
