<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
            FirstAccountsSeeder::class,
            FirstPrefixSeeder::class,
        ]);

        // Local test accounts for development and the end-to-end tests only
        // (TDR-009): a studio owner (password `password`), and two staff
        // accounts (PIN `1234`): one to log in with, one the lockout test locks.
        // A super admin (password `password`) and a "عميل" tablet account
        // (PIN `1234`) for the per-role landing and menu tests (T-021).
        if (app()->environment('local', 'testing')) {
            $this->createTestAccount('test', 'Test User', Role::StudioOwner, withPassword: true);
            $this->createTestAccount('test-staff', 'Test Staff', Role::Staff);
            $this->createTestAccount('test-lock', 'Test Lock', Role::Staff);
            $this->createTestAccount('test-admin', 'Test Admin', Role::SuperAdmin, withPassword: true);
            $this->createTestAccount('test-tablet', 'Test Tablet', Role::Client);
        }
    }

    private function createTestAccount(string $username, string $name, Role $role, bool $withPassword = false): void
    {
        if (User::query()->where('username', $username)->exists()) {
            return;
        }

        $factory = $withPassword ? User::factory()->withPassword() : User::factory();

        $factory->create(['name' => $name, 'username' => $username])->assignRole($role);
    }
}
