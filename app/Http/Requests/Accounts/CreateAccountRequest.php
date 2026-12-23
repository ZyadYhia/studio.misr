<?php

namespace App\Http\Requests\Accounts;

use App\DataTransferObjects\Input\CreateAccountData;
use App\Enums\Role;
use App\Http\Requests\Accounts\Concerns\ValidatesLoginSecret;
use App\Http\Requests\Accounts\Concerns\ValidatesNameAndUsername;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;
use Illuminate\Validation\Rules\In;

/**
 * A new staff, studio owner, "عميل" or (super admin only) later-role account
 * (PRD 03 D3-11, D3-14, D3-35, D3-39).
 * Staff can't create any account (D3-15). Usernames: English letters, digits,
 * `.`, `_`, `-`, saved in lowercase, unique (TDR-009).
 */
class CreateAccountRequest extends FormRequest
{
    use ValidatesLoginSecret;
    use ValidatesNameAndUsername;

    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null || ! $user->can('viewAny', User::class)) {
            return false;
        }

        $role = Role::tryFrom($this->string('role')->value());

        // A role created later, or an unknown one, is checked by the
        // validation below (D3-39).
        return $role === null || $user->can('create', [User::class, $role]);
    }

    protected function prepareForValidation(): void
    {
        $this->prepareNameAndUsername();
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->nameAndUsernameRules(),
            'role' => ['required', 'string', $this->roleRule()],
            ...$this->secretRules($this->input('role') === Role::StudioOwner->value),
        ];
    }

    /**
     * Staff, studio owner and "عميل" (their policy checks are in authorize());
     * a role created later only for the super admin (PRD 03 D3-39, D3-56).
     */
    private function roleRule(): In|Exists
    {
        return ($this->user()?->can('createWithLaterRole', User::class) ?? false)
            ? Rule::exists('roles', 'name')->whereNot('name', Role::SuperAdmin->value)
            : Rule::in([Role::Staff->value, Role::StudioOwner->value, Role::Client->value]);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...$this->nameAndUsernameMessages(),
            'role.*' => __('accounts.validation.role'),
            ...$this->secretMessages(),
        ];
    }

    public function toData(): CreateAccountData
    {
        return new CreateAccountData(
            name: $this->string('name')->value(),
            username: $this->string('username')->value(),
            role: $this->string('role')->value(),
            method: $this->loginMethod(),
            secret: $this->newSecret(),
        );
    }
}
