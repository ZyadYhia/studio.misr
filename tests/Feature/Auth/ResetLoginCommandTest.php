<?php

use App\Enums\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Hash;
use Illuminate\Testing\PendingCommand;
use Spatie\Activitylog\Models\Activity;

use function Pest\Laravel\artisan;
use function Pest\Laravel\seed;

/*
 * `user:reset-login` resets a PIN or password on the server (PRD 03 D3-28,
 * TDR-009, TDR-011).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

function resetLogin(string $username): PendingCommand
{
    $command = artisan('user:reset-login', ['username' => $username]);

    if (! $command instanceof PendingCommand) {
        throw new LogicException('The console output must be mocked to answer the command\'s questions.');
    }

    return $command;
}

it('gives staff a new PIN, without asking for a method', function () {
    $staff = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

    resetLogin('mona')
        ->expectsQuestion('New PIN (4 digits)', '5678')
        ->assertSuccessful();

    expect(Hash::check('5678', (string) $staff->refresh()->pin))->toBeTrue();
});

it('lets the super admin switch to a password, clearing the PIN', function () {
    $superAdmin = User::factory()->create(['username' => 'zyad'])->assignRole(Role::SuperAdmin);

    resetLogin('zyad')
        ->expectsChoice("New login method for {$superAdmin->name}", 'password', ['pin', 'password'])
        ->expectsQuestion('New password', 'a-new-long-password')
        ->assertSuccessful();

    $superAdmin->refresh();
    expect(Hash::check('a-new-long-password', (string) $superAdmin->password))->toBeTrue()
        ->and($superAdmin->pin)->toBeNull();
});

it('lets an owner switch to a PIN, clearing the password', function () {
    $owner = User::factory()->withPassword()->create(['username' => 'boss'])->assignRole(Role::StudioOwner);

    resetLogin('boss')
        ->expectsChoice("New login method for {$owner->name}", 'pin', ['pin', 'password'])
        ->expectsQuestion('New PIN (4 digits)', '4321')
        ->assertSuccessful();

    $owner->refresh();
    expect(Hash::check('4321', (string) $owner->pin))->toBeTrue()
        ->and($owner->password)->toBeNull();
});

it('removes the lock and the wrong-try count', function () {
    $staff = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);
    $staff->forceFill(['failed_login_attempts' => 5, 'locked_until' => Date::now()->addMinutes(3)])->save();

    resetLogin('mona')
        ->expectsQuestion('New PIN (4 digits)', '5678')
        ->assertSuccessful();

    $staff->refresh();
    expect($staff->failed_login_attempts)->toBe(0)
        ->and($staff->locked_until)->toBeNull();
});

it('logs the reset with the method only, never the secret', function () {
    $staff = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

    resetLogin('mona')
        ->expectsQuestion('New PIN (4 digits)', '5678')
        ->assertSuccessful();

    $row = Activity::query()->sole();

    expect($row->event)->toBe('auth.login_reset')
        ->and($row->subject?->is($staff))->toBeTrue()
        ->and($row->causer_id)->toBeNull()
        ->and($row->attribute_changes?->get('attributes'))->toBe(['method' => 'pin'])
        ->and($row->toJson())->not->toContain('5678');
});

it('refuses a PIN that is not 4 English digits', function (string $pin) {
    $staff = User::factory()->create(['username' => 'mona'])->assignRole(Role::Staff);

    resetLogin('mona')
        ->expectsQuestion('New PIN (4 digits)', $pin)
        ->expectsOutputToContain('A PIN is exactly 4 English digits.')
        ->assertFailed();

    expect(Hash::check('1234', (string) $staff->refresh()->pin))->toBeTrue()
        ->and(Activity::query()->count())->toBe(0);
})->with(['123', '12345', 'abcd', '١٢٣٤']);

it('gives a role created later a PIN only', function () {
    Spatie\Permission\Models\Role::findOrCreate('reception');
    $user = User::factory()->create(['username' => 'reception'])->assignRole('reception');

    resetLogin('reception')
        ->expectsQuestion('New PIN (4 digits)', '5678')
        ->assertSuccessful();

    expect(Hash::check('5678', (string) $user->refresh()->pin))->toBeTrue();
});

it('fails for an unknown username', function () {
    resetLogin('nobody')
        ->expectsOutputToContain('No account has the username [nobody].')
        ->assertFailed();
});
