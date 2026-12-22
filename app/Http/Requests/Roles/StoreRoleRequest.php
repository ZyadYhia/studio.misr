<?php

namespace App\Http\Requests\Roles;

use App\Contracts\Repositories\RoleRepositoryContract;
use App\DataTransferObjects\Input\CreateRoleData;
use App\Http\Requests\Roles\Concerns\ValidatesRoleName;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Spatie\Permission\Models\Role;

/**
 * A new role, with a name only; its permissions are ticked after (PRD 03
 * D3-37, D3-57, D3-58).
 */
class StoreRoleRequest extends FormRequest
{
    use ValidatesRoleName;

    public function authorize(): bool
    {
        return $this->user()?->can('create', Role::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(RoleRepositoryContract $roles): array
    {
        return $this->nameRules($roles);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->nameMessages();
    }

    public function toData(): CreateRoleData
    {
        return new CreateRoleData($this->string('name')->value());
    }
}
