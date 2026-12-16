<?php

use App\Enums\Locale;
use App\Enums\Role;
use App\Enums\Theme;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\patch;
use function Pest\Laravel\seed;

/*
 * The light/dark toggle and the language switch save to the user's account
 * (design-system.md DS-3, DS-6, DS-7, DS-9; PRD 00 D21; T-005).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
});

it('saves the light/dark choice for every role, the tablet included', function (Role $role, ?string $theme) {
    $user = User::factory()->create(['theme' => null])->assignRole($role);

    actingAs($user)
        ->from(route('home'))
        ->patch(route('preferences.theme.update'), ['theme' => $theme])
        ->assertRedirect(route('home'))
        ->assertSessionHasNoErrors();

    expect($user->fresh()?->theme)->toBe($theme === null ? null : Theme::from($theme));
})->with(Role::cases())->with(['light', 'dark', null]);

it('goes back to following the device when Device is chosen', function () {
    $user = User::factory()->create(['theme' => Theme::Dark]);

    actingAs($user)->patch(route('preferences.theme.update'), ['theme' => null]);

    expect($user->fresh()?->theme)->toBeNull();
});

it('refuses an unknown or missing theme', function (array $payload) {
    $user = User::factory()->create(['theme' => Theme::Light]);

    actingAs($user)
        ->patch(route('preferences.theme.update'), $payload)
        ->assertSessionHasErrors('theme');

    expect($user->fresh()?->theme)->toBe(Theme::Light);
})->with([
    'unknown' => [['theme' => 'blue']],
    'missing' => [[]],
]);

it('saves the language', function (Role $role) {
    $user = User::factory()->create(['locale' => Locale::Arabic])->assignRole($role);

    actingAs($user)
        ->patch(route('preferences.locale.update'), ['locale' => 'en'])
        ->assertSessionHasNoErrors();

    expect($user->fresh()?->locale)->toBe(Locale::English);
})->with([Role::SuperAdmin, Role::StudioOwner, Role::Staff]);

it('refuses an unknown or missing language', function (array $payload) {
    $user = User::factory()->create(['locale' => Locale::Arabic]);

    actingAs($user)
        ->patch(route('preferences.locale.update'), $payload)
        ->assertSessionHasErrors('locale');

    expect($user->fresh()?->locale)->toBe(Locale::Arabic);
})->with([
    'unknown' => [['locale' => 'fr']],
    'missing' => [[]],
]);

it('sends guests to the login page', function (string $route, array $payload) {
    patch(route($route), $payload)->assertRedirect(route('login'));
})->with([
    ['preferences.theme.update', ['theme' => 'dark']],
    ['preferences.locale.update', ['locale' => 'en']],
]);

it('does not write the activity history', function () {
    actingAs(User::factory()->create())
        ->patch(route('preferences.theme.update'), ['theme' => 'dark']);
    actingAs(User::factory()->create())
        ->patch(route('preferences.locale.update'), ['locale' => 'en']);

    expect(Activity::query()->count())->toBe(0);
});

it('renders the page in the user\'s language, direction and theme', function (Locale $locale, ?Theme $theme, string $html) {
    $user = User::factory()->create(['locale' => $locale, 'theme' => $theme])->assignRole(Role::Staff);

    actingAs($user)
        ->get(route('entries.waiting'))
        ->assertOk()
        ->assertSee($html, escape: false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', $locale->value)
            ->where('theme', $theme?->value));

    expect(app()->getLocale())->toBe($locale->value);
})->with([
    'Arabic, dark' => [Locale::Arabic, Theme::Dark, '<html lang="ar" dir="rtl" data-theme="dark" class="dark">'],
    'English, light' => [Locale::English, Theme::Light, '<html lang="en" dir="ltr" data-theme="light" class="">'],
    'Arabic, device' => [Locale::Arabic, null, '<html lang="ar" dir="rtl" data-theme="" class="">'],
]);

it('shows guests the default: Arabic, right to left, following the device', function () {
    get(route('login'))
        ->assertOk()
        ->assertSee('<html lang="ar" dir="rtl" data-theme="" class="">', escape: false)
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'ar')->where('theme', null));
});
