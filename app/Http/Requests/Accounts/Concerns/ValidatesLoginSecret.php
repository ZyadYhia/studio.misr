<?php

namespace App\Http\Requests\Accounts\Concerns;

use App\Enums\LoginMethod;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * The login method and the new PIN or password, the same rules as the server
 * reset command: a PIN is exactly 4 English digits; a password follows
 * Password::defaults(); only a super admin or studio owner account may use a
 * password (PRD 03 D3-18, D3-48, TDR-009).
 */
trait ValidatesLoginSecret
{
    /**
     * @return array<string, array<mixed>>
     */
    protected function secretRules(bool $mayUsePassword): array
    {
        $methods = $mayUsePassword
            ? [LoginMethod::Pin->value, LoginMethod::Password->value]
            : [LoginMethod::Pin->value];

        return [
            'method' => ['required', 'string', Rule::in($methods)],
            'secret' => $this->input('method') === LoginMethod::Password->value
                ? ['required', 'string', 'max:255', Password::defaults()]
                : ['required', 'string', 'regex:/^[0-9]{4}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function secretMessages(): array
    {
        return [
            'method.*' => __('accounts.validation.method'),
            'secret.required' => __('accounts.validation.secret_required'),
            'secret.regex' => __('accounts.validation.pin'),
            'secret.max' => __('accounts.validation.password_max'),
        ];
    }

    public function loginMethod(): LoginMethod
    {
        return LoginMethod::from($this->string('method')->value());
    }

    public function newSecret(): string
    {
        return $this->string('secret')->value();
    }
}
