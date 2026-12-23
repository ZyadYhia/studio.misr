<?php

namespace App\Http\Requests\OwnAccount;

use App\DataTransferObjects\Input\UpdateOwnProfileData;
use App\Http\Requests\Accounts\Concerns\ValidatesNameAndUsername;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The logged-in user's own name and username, with the accounts screen's
 * rules; the username may stay their own (PRD 03 D3-33, D3-60, TDR-009).
 */
class UpdateOwnProfileRequest extends FormRequest
{
    use ValidatesNameAndUsername;

    /**
     * The errors go to their own bag, so they show only under the Details card.
     */
    protected $errorBag = 'profile';

    public function authorize(): bool
    {
        return $this->user()?->can('editOwnProfile', User::class) ?? false;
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
        return $this->nameAndUsernameRules($this->user()?->id);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->nameAndUsernameMessages();
    }

    public function toData(): UpdateOwnProfileData
    {
        return new UpdateOwnProfileData(
            name: $this->string('name')->value(),
            username: $this->string('username')->value(),
        );
    }
}
