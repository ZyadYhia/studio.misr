<?php

namespace App\Http\Requests\Auth;

use App\DataTransferObjects\Input\LoginData;
use Illuminate\Contracts\Validation\ValidationRule;
use Laravel\Fortify\Fortify;
use Laravel\Fortify\Http\Requests\LoginRequest as FortifyLoginRequest;

/**
 * The login form: a username (picked from the dropdown or typed) and one
 * secret field, the PIN or the password (PRD 03 D3-16, TDR-009). Bound in
 * place of Fortify's own request, so Fortify's login route uses it.
 */
class LoginRequest extends FortifyLoginRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            Fortify::username() => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ];
    }

    public function toData(): LoginData
    {
        return new LoginData(
            username: $this->string(Fortify::username())->value(),
            secret: $this->string('password')->value(),
        );
    }
}
