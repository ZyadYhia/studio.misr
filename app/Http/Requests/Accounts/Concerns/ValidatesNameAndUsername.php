<?php

namespace App\Http\Requests\Accounts\Concerns;

use Illuminate\Validation\Rule;

/**
 * An account's name and username, on the accounts screen and on "My account
 * settings": the name trimmed, required, at most 255 characters; the
 * username trimmed and saved in lowercase, English letters, digits, `.`,
 * `_`, `-`, at most 255 characters, and unique (TDR-009, PRD 03 D3-33).
 */
trait ValidatesNameAndUsername
{
    protected function prepareNameAndUsername(): void
    {
        if (is_string($this->input('username'))) {
            $this->merge(['username' => mb_strtolower(trim($this->input('username')))]);
        }

        if (is_string($this->input('name'))) {
            $this->merge(['name' => trim($this->input('name'))]);
        }
    }

    /**
     * @param  int|null  $ownId  The account being renamed, which may keep its username.
     * @return array<string, array<mixed>>
     */
    protected function nameAndUsernameRules(?int $ownId = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9._-]+$/', Rule::unique('users', 'username')->ignore($ownId)],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function nameAndUsernameMessages(): array
    {
        return [
            'name.required' => __('accounts.validation.name_required'),
            'name.max' => __('accounts.validation.name_max'),
            'username.required' => __('accounts.validation.username_required'),
            'username.max' => __('accounts.validation.username_max'),
            'username.regex' => __('accounts.validation.username_format'),
            'username.unique' => __('accounts.validation.username_taken'),
        ];
    }
}
