<?php

namespace App\Http\Requests\Accounts;

use App\DataTransferObjects\Input\ResetAccountLoginData;
use App\Enums\Role;
use App\Http\Requests\Accounts\Concerns\ChangesAccount;
use App\Http\Requests\Accounts\Concerns\ValidatesLoginSecret;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * A new PIN, or for a studio owner a PIN or a password (PRD 03 D3-26, D3-28,
 * D3-32, D3-48).
 */
class ResetAccountLoginRequest extends FormRequest
{
    use ChangesAccount;
    use ValidatesLoginSecret;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->secretRules($this->account()->hasRole(Role::StudioOwner));
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->secretMessages();
    }

    public function toData(): ResetAccountLoginData
    {
        return new ResetAccountLoginData(
            accountId: $this->account()->id,
            method: $this->loginMethod(),
            secret: $this->newSecret(),
        );
    }
}
