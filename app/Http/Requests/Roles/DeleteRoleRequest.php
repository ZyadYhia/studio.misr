<?php

namespace App\Http\Requests\Roles;

use App\Http\Requests\Roles\Concerns\ChangesRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Spatie\Permission\Models\Role;

/**
 * Removes a role created later; built-in roles can't be removed. "No account
 * has it" is the service's rule (PRD 03 D3-40).
 */
class DeleteRoleRequest extends FormRequest
{
    use ChangesRole;

    public function authorize(): bool
    {
        return ! $this->roleIsBuiltIn() && ($this->user()?->can('delete', Role::class) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }
}
