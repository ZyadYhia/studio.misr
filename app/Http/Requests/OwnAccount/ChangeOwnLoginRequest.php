<?php

namespace App\Http\Requests\OwnAccount;

use App\Contracts\Services\AuthenticationServiceContract;
use App\DataTransferObjects\Input\ChangeOwnLoginData;
use App\Http\Requests\Accounts\Concerns\ValidatesLoginSecret;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The logged-in user's login method and its new PIN or password, typed twice
 * (PRD 03 D3-30, D3-60). The accounts screen's rules: a PIN is exactly 4
 * English digits, a password follows Password::defaults() and is at most 255
 * characters; only super admin and studio owner accounts may choose a
 * password (D3-18, TDR-009).
 */
class ChangeOwnLoginRequest extends FormRequest
{
    use ValidatesLoginSecret;

    /**
     * The errors go to their own bag, so they show only under the Login card.
     */
    protected $errorBag = 'login';

    public function authorize(): bool
    {
        return $this->user()?->can('changeOwnLogin', User::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->user();

        assert($user instanceof User);

        return [
            ...$this->secretRules(app(AuthenticationServiceContract::class)->canUsePassword($user)),
            'secret_confirmation' => ['required', 'string', 'same:secret'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...$this->secretMessages(),
            'secret_confirmation.*' => __('account.login.mismatch'),
        ];
    }

    public function toData(): ChangeOwnLoginData
    {
        return new ChangeOwnLoginData(
            method: $this->loginMethod(),
            secret: $this->newSecret(),
        );
    }
}
