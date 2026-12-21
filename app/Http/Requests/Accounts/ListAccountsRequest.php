<?php

namespace App\Http\Requests\Accounts;

use App\DataTransferObjects\Output\AccountAbilitiesData;
use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ListAccountsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', User::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    /**
     * Super admin accounts are listed for the super admin only (PRD 03 D3-49).
     */
    public function withSuperAdmins(): bool
    {
        return $this->account()->hasRole(Role::SuperAdmin);
    }

    public function abilities(): AccountAbilitiesData
    {
        $user = $this->account();

        return new AccountAbilitiesData(
            creatableRoles: array_values(array_filter(
                [Role::Staff, Role::StudioOwner, Role::Client],
                fn (Role $role): bool => $user->can('create', [User::class, $role]),
            )),
            manageOwnerAccounts: $user->can(Permission::ManageOwnerAccountStatus->value),
            manageOtherAccounts: $user->can(Permission::ManageStaffAccounts->value),
            changeRoles: $user->can(Permission::AssignRoles->value),
        );
    }

    private function account(): User
    {
        $user = $this->user();

        assert($user instanceof User);

        return $user;
    }
}
