<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Enums\Screen;
use App\Models\SystemStatus;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * The failed-backup banner (T-026; PRD 03 D3-42, D3-43; TDR-016;
 * design-system.md DS-36). It is shared with every page of the app shell,
 * only for users with "See backup status". Channel authorisation for
 * `backup-status` is covered per role in
 * tests/Feature/Broadcasting/ChannelAuthorizationTest.php.
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    travelTo(CarbonImmutable::parse('2026-12-23 15:30', 'Africa/Cairo'));
});

/**
 * @param  array<string, mixed>  $value
 */
function storeLastBackup(array $value): void
{
    SystemStatus::query()->updateOrCreate(['key' => 'last_backup'], ['value' => [
        'status' => 'failed',
        'at' => '2026-12-23T01:00:00Z',
        'pending_upload' => false,
        'copy_made' => false,
        'error' => 'disk I/O error',
        ...$value,
    ]]);
}

function backupViewer(Role $role): User
{
    return User::factory()->create()->assignRole($role);
}

it('shows the failed text to the studio owner and the super admin while the copy failed', function (Role $role) {
    storeLastBackup([]);
    actingAs(backupViewer($role));

    get(route(Screen::PrintingReport->value))->assertInertia(fn (Assert $page) => $page
        ->where('backupStatus', true)
        ->where('backupNotice', [
            'uploadWaiting' => false,
            'date' => '2026-12-23',
            'time' => '3:00',
            'isPm' => false,
            'isToday' => true,
        ]));
})->with([Role::StudioOwner, Role::SuperAdmin]);

it('shows the upload-waiting text while a copy was made and its upload waits', function () {
    storeLastBackup(['pending_upload' => true, 'copy_made' => true, 'at' => '2026-12-21T12:05:00Z']);
    actingAs(backupViewer(Role::StudioOwner));

    get(route(Screen::PrintingReport->value))->assertInertia(fn (Assert $page) => $page
        ->where('backupNotice', [
            'uploadWaiting' => true,
            'date' => '2026-12-21',
            'time' => '2:05',
            'isPm' => true,
            'isToday' => false,
        ]));
});

it('shows the failed text when the copy failed even though an older copy waits', function () {
    storeLastBackup(['pending_upload' => true, 'copy_made' => false]);
    actingAs(backupViewer(Role::StudioOwner));

    get(route(Screen::PrintingReport->value))
        ->assertInertia(fn (Assert $page) => $page->where('backupNotice.uploadWaiting', false));
});

it('reads a result written before T-026 (no copy_made) as a copy that was made', function () {
    SystemStatus::query()->create(['key' => 'last_backup', 'value' => [
        'status' => 'failed', 'at' => '2026-12-23T01:00:00Z', 'pending_upload' => true, 'error' => 'offline',
    ]]);
    actingAs(backupViewer(Role::StudioOwner));

    get(route(Screen::PrintingReport->value))
        ->assertInertia(fn (Assert $page) => $page->where('backupNotice.uploadWaiting', true));
});

it('shows nothing after a fully successful run, or before any backup ran', function (bool $ran) {
    if ($ran) {
        storeLastBackup(['status' => 'success', 'pending_upload' => false, 'copy_made' => true, 'error' => null]);
    }
    actingAs(backupViewer(Role::SuperAdmin));

    get(route(Screen::PrintingReport->value))->assertInertia(fn (Assert $page) => $page
        ->where('backupStatus', true)
        ->where('backupNotice', null));
})->with([
    'success' => [true],
    'no backup yet' => [false],
]);

it('never shows it to staff, whatever the result', function (bool $uploadWaiting) {
    storeLastBackup(['pending_upload' => $uploadWaiting, 'copy_made' => $uploadWaiting]);
    actingAs(backupViewer(Role::Staff));

    get(route(Screen::WaitingForPhotoNumber->value))->assertInertia(fn (Assert $page) => $page
        ->where('backupStatus', false)
        ->where('backupNotice', null));
})->with([
    'failed' => [false],
    'pending upload' => [true],
]);

it('is controlled by the "See backup status" permission, not the role name', function () {
    storeLastBackup([]);
    $role = RoleModel::create(['name' => 'backup_watcher'])->givePermissionTo([
        Permission::SeeBackupStatus->value,
        Permission::SearchAndCopy->value,
    ]);
    actingAs(User::factory()->create()->assignRole($role));

    get(route(Screen::Search->value))->assertInertia(fn (Assert $page) => $page
        ->where('backupStatus', true)
        ->where('backupNotice.uploadWaiting', false));
});

it('is shared with every page of the app shell, the 403 page included', function () {
    storeLastBackup([]);
    actingAs(backupViewer(Role::StudioOwner));

    foreach ([Screen::PrintingReport, Screen::ActivityHistory, Screen::Accounts, Screen::Settings, Screen::Search] as $screen) {
        get(route($screen->value))->assertInertia(fn (Assert $page) => $page->where('backupNotice.uploadWaiting', false));
    }

    get(route(Screen::RolesAndPermissions->value))->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page->where('backupNotice.uploadWaiting', false));
});
