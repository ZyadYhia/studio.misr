<?php

use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\DataTransferObjects\Output\PhotoNumberPrefixData;
use App\Enums\Role;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\seed;

/*
 * The reference slice (T-004): Form Request → controller → service contract →
 * service → repository contract → repository → model → output DTO → page.
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

it('shows the prefixes to users who manage settings, default first, as DTOs', function (Role $role) {
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);
    $default = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);

    actingAs(User::factory()->create()->assignRole($role))
        ->get(route('photo-number-prefixes.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/photo-number-prefixes/index')
            ->has('prefixes', 2)
            ->where('prefixes.0', ['id' => $default->id, 'value' => 'IMG_', 'isDefault' => true])
            ->where('prefixes.1.value', 'DSC_'));
})->with([Role::SuperAdmin, Role::StudioOwner]);

it('refuses users without the settings permission', function () {
    actingAs(User::factory()->create()->assignRole(Role::Staff))
        ->get(route('photo-number-prefixes.index'))
        ->assertForbidden();
});

it('sends "عميل" back to the customer form (T-021)', function () {
    actingAs(User::factory()->create()->assignRole(Role::Client))
        ->get(route('photo-number-prefixes.index'))
        ->assertRedirect(route('entries.create'));
});

it('sends guests to the login page', function () {
    get(route('photo-number-prefixes.index'))->assertRedirect(route('login'));
});

it('returns output DTOs from the service, never models', function () {
    PhotoNumberPrefix::factory()->count(2)->create();

    $prefixes = app(PhotoNumberPrefixServiceContract::class)->list();

    expect($prefixes)->toHaveCount(2);

    foreach ($prefixes as $prefix) {
        expect($prefix)->toBeInstanceOf(PhotoNumberPrefixData::class);
    }
});
