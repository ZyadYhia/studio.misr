<?php

namespace App\Console\Commands;

use App\Contracts\Services\AuthenticationServiceContract;
use App\DataTransferObjects\Input\ResetLoginData;
use App\Enums\LoginMethod;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

/**
 * Resets a user's PIN or password on the server, e.g. a forgotten super admin
 * login (PRD 03 D3-28, TDR-009). Staff and "عميل" get a PIN; the studio owner
 * and the super admin choose PIN or password. The other one is cleared, the
 * lock is removed, and the reset is logged without the secret (TDR-011).
 */
#[Signature('user:reset-login {username : The username of the account to reset}')]
#[Description('Reset the PIN or password of a user')]
class ResetLogin extends Command
{
    public function handle(AuthenticationServiceContract $authentication): int
    {
        $username = mb_strtolower($this->argument('username'));
        $account = $authentication->findAccount($username);

        if ($account === null) {
            $this->components->error("No account has the username [{$username}].");

            return self::FAILURE;
        }

        $method = $account->canUsePassword ? $this->askMethod($account->name) : LoginMethod::Pin;

        $secret = $this->secret($method === LoginMethod::Pin ? 'New PIN (4 digits)' : 'New password');

        if (! is_string($secret)) {
            $secret = '';
        }

        $validator = Validator::make(['secret' => $secret], [
            'secret' => $method === LoginMethod::Pin
                ? ['required', 'regex:/^[0-9]{4}$/']
                : ['required', 'string', 'max:255', Password::defaults()],
        ], [
            'secret.regex' => 'A PIN is exactly 4 English digits.',
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->components->error($error);
            }

            return self::FAILURE;
        }

        $authentication->resetLogin(new ResetLoginData(
            username: $account->username,
            method: $method,
            secret: $secret,
        ));

        $this->components->info("The {$method->value} of [{$account->username}] was reset.");

        return self::SUCCESS;
    }

    private function askMethod(string $name): LoginMethod
    {
        $answer = $this->choice(
            "New login method for {$name}",
            [LoginMethod::Pin->value, LoginMethod::Password->value],
            LoginMethod::Pin->value,
        );

        return is_string($answer) ? LoginMethod::from($answer) : LoginMethod::Pin;
    }
}
