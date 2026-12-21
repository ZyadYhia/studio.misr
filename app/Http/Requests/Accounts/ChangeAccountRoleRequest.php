<?php

namespace App\Http\Requests\Accounts;

use App\DataTransferObjects\Input\ChangeAccountRoleData;
use App\Enums\Role;
use App\Http\Requests\Accounts\Concerns\ChangesAccount;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Gives an account another role: super admin only (PRD 03 D3-39). Super admin
 * and "عميل" accounts keep their role, and the new role is staff, studio
 * owner or a role created later (D3-56, as the Accounts design shows). The
 * account changed is told apart by its role (TDR-010, accounts screen).
 */
class ChangeAccountRoleRequest extends FormRequest
{
    use ChangesAccount;

    /**
     * Errors go to their own bag, so the role dialog shows them.
     *
     * @var string
     */
    protected $errorBag = 'role';

    public function authorize(): bool
    {
        $account = $this->account();

        return ! $account->hasAnyRole([Role::SuperAdmin->value, Role::Client->value])
            && ($this->user()?->can('changeRole', $account) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'role' => [
                'required',
                'string',
                Rule::exists('roles', 'name')->whereNotIn('name', [Role::SuperAdmin->value, Role::Client->value]),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'role.*' => __('accounts.validation.role'),
        ];
    }

    public function toData(): ChangeAccountRoleData
    {
        return new ChangeAccountRoleData(
            accountId: $this->account()->id,
            role: $this->string('role')->value(),
        );
    }
}
