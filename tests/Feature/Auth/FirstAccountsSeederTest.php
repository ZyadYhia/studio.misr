<?php

use App\Enums\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\FirstAccountsSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

use function Pest\Laravel\seed;

/*
 * The first super admin and the "عميل" account come from .env (PRD 03 D3-21,
 * D3-29, D3-35; TDR-009).
 */

beforeEach(function () {
    config()->set('auth.first_accounts', [
        'super_admin' => ['name' => 'Zyad', 'username' => 'Zyad', 'password' => 'a-long-secret-password'],
        'client' => ['username' => 'tablet', 'pin' => '2468'],
    ]);
});

it('creates the first super admin with a password and the "عميل" account with a PIN', function () {
    seed(DatabaseSeeder::class);

    $superAdmin = User::query()->where('username', 'zyad')->sole();
    $client = User::query()->where('username', 'tablet')->sole();

    expect($superAdmin->hasRole(Role::SuperAdmin))->toBeTrue()
        ->and($superAdmin->name)->toBe('Zyad')
        ->and($superAdmin->pin)->toBeNull()
        ->and(Hash::check('a-long-secret-password', (string) $superAdmin->password))->toBeTrue()
        ->and($client->hasRole(Role::Client))->toBeTrue()
        ->and($client->name)->toBe('عميل')
        ->and($client->password)->toBeNull()
        ->and(Hash::check('2468', (string) $client->pin))->toBeTrue();
});

it('creates the local test accounts only in local and testing', function () {
    seed(DatabaseSeeder::class);

    $owner = User::query()->where('username', 'test')->sole();

    expect($owner->hasRole(Role::StudioOwner))->toBeTrue()
        ->and($owner->pin)->toBeNull()
        ->and(Hash::check('password', (string) $owner->password))->toBeTrue();

    foreach (['test-staff', 'test-lock'] as $username) {
        $staff = User::query()->where('username', $username)->sole();

        expect($staff->hasRole(Role::Staff))->toBeTrue()
            ->and(Hash::check('1234', (string) $staff->pin))->toBeTrue();
    }
});

it('does not create the test owner in production', function () {
    app()->detectEnvironment(fn () => 'production');

    // db:seed asks for confirmation in production; --force answers it, as a
    // real production deploy does. Without it the prompt either fails the test
    // (Windows) or answers "no" and seeds nothing (CI), proving nothing.
    expect(Artisan::call('db:seed', ['--class' => DatabaseSeeder::class, '--force' => true]))->toBe(0);

    expect(User::query()->whereIn('username', ['zyad', 'tablet'])->count())->toBe(2)
        ->and(User::query()->whereIn('username', ['test', 'test-staff', 'test-lock', 'test-admin', 'test-tablet'])->exists())->toBeFalse();
});

it('never changes an existing account when it runs again', function () {
    seed(DatabaseSeeder::class);
    config()->set('auth.first_accounts.client.pin', '1357');

    seed(DatabaseSeeder::class);

    // The super admin, "عميل" and the 5 local test accounts (T-006, T-021).
    expect(User::query()->count())->toBe(7)
        ->and(Hash::check('2468', (string) User::query()->where('username', 'tablet')->sole()->pin))->toBeTrue();
});

it('stops with a clear error when a value is missing', function (string $key, string $envKey) {
    seed(RolesAndPermissionsSeeder::class);
    config()->set("auth.first_accounts.{$key}", '');

    expect(fn () => seed(FirstAccountsSeeder::class))->toThrow(RuntimeException::class, $envKey);
})->with([
    ['super_admin.name', 'SUPER_ADMIN_NAME'],
    ['super_admin.username', 'SUPER_ADMIN_USERNAME'],
    ['super_admin.password', 'SUPER_ADMIN_PASSWORD'],
    ['client.username', 'CLIENT_USERNAME'],
    ['client.pin', 'CLIENT_PIN'],
]);

it('refuses a "عميل" PIN that is not 4 digits', function () {
    seed(RolesAndPermissionsSeeder::class);
    config()->set('auth.first_accounts.client.pin', '12a4');

    expect(fn () => seed(FirstAccountsSeeder::class))->toThrow(RuntimeException::class, 'CLIENT_PIN');
});

it('keeps no credentials in the committed files', function () {
    $example = (string) file_get_contents(base_path('.env.example'));

    foreach (['SUPER_ADMIN_NAME', 'SUPER_ADMIN_USERNAME', 'SUPER_ADMIN_PASSWORD', 'CLIENT_USERNAME', 'CLIENT_PIN'] as $key) {
        expect($example)->toMatch("/^{$key}=$/m");
    }
});
