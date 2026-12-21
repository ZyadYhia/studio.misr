<?php

namespace App\Http\Requests\Accounts;

use App\Http\Requests\Accounts\Concerns\ChangesAccount;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Disabling or re-enabling an account (PRD 03 D3-11, D3-31, D3-34, D3-47).
 */
class ChangeAccountStatusRequest extends FormRequest
{
    use ChangesAccount;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    public function accountId(): int
    {
        return $this->account()->id;
    }
}
