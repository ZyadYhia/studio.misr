<?php

namespace App\Http\Requests\OwnAccount;

use App\DataTransferObjects\Output\OwnAccountAbilitiesData;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Opening "My account settings": for anyone with either own-account
 * permission (PRD 03 D3-60). "عميل" has neither (D3-33).
 */
class ShowOwnAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewOwnAccount', User::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    public function abilities(): OwnAccountAbilitiesData
    {
        $user = $this->user();

        assert($user instanceof User);

        return new OwnAccountAbilitiesData(
            editProfile: $user->can('editOwnProfile', User::class),
            changeLogin: $user->can('changeOwnLogin', User::class),
        );
    }
}
