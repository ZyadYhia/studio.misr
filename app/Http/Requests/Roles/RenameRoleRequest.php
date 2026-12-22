<?php

namespace App\Http\Requests\Roles;

use App\Contracts\Repositories\RoleRepositoryContract;
use App\DataTransferObjects\Input\RenameRoleData;
use App\Http\Requests\Roles\Concerns\ChangesRole;
use App\Http\Requests\Roles\Concerns\ValidatesRoleName;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Spatie\Permission\Models\Role;

/**
 * Renames a role created later; built-in roles can't be renamed (PRD 03
 * D3-40, D3-57).
 */
class RenameRoleRequest extends FormRequest
{
    use ChangesRole;
    use ValidatesRoleName;

    public function authorize(): bool
    {
        return ! $this->roleIsBuiltIn() && ($this->user()?->can('update', Role::class) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(RoleRepositoryContract $roles): array
    {
        return $this->nameRules($roles, $this->roleId());
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->nameMessages();
    }

    public function toData(): RenameRoleData
    {
        return new RenameRoleData(
            roleId: $this->roleId(),
            name: $this->string('name')->value(),
        );
    }
}
