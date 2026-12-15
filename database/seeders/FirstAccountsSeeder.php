<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * The first super admin (password) and the "عميل" tablet account (PIN), from
 * the `.env` values in `config('auth.first_accounts')` (PRD 03 D3-21, D3-29,
 * D3-35; TDR-009). An account whose username already exists is left as it is,
 * so running the seeder again never changes a PIN or password.
 */
class FirstAccountsSeeder extends Seeder
{
    public const string CLIENT_NAME = 'عميل';

    public function run(): void
    {
        $this->createAccount(
            role: Role::SuperAdmin,
            name: $this->value('super_admin.name', 'SUPER_ADMIN_NAME'),
            username: $this->value('super_admin.username', 'SUPER_ADMIN_USERNAME'),
            credentials: ['password' => $this->value('super_admin.password', 'SUPER_ADMIN_PASSWORD')],
        );

        $pin = $this->value('client.pin', 'CLIENT_PIN');

        if (preg_match('/^[0-9]{4}$/', $pin) !== 1) {
            throw new RuntimeException('CLIENT_PIN in .env must be exactly 4 English digits.');
        }

        $this->createAccount(
            role: Role::Client,
            name: self::CLIENT_NAME,
            username: $this->value('client.username', 'CLIENT_USERNAME'),
            credentials: ['pin' => $pin],
        );
    }

    /**
     * @param  array<string, string>  $credentials
     */
    private function createAccount(Role $role, string $name, string $username, array $credentials): void
    {
        $username = mb_strtolower($username);

        if (User::query()->where('username', $username)->exists()) {
            return;
        }

        User::query()->create([
            'name' => $name,
            'username' => $username,
            ...$credentials,
        ])->assignRole($role);
    }

    private function value(string $key, string $envKey): string
    {
        $value = config("auth.first_accounts.{$key}");

        if (! is_string($value) || trim($value) === '') {
            throw new RuntimeException("{$envKey} is missing in .env: the seeder needs it to create the first accounts (TDR-009).");
        }

        return trim($value);
    }
}
