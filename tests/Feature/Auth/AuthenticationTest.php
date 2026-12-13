<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertAuthenticatedAs;
use function Pest\Laravel\assertGuest;
use function Pest\Laravel\get;
use function Pest\Laravel\post;

/*
 * Until the PIN login (T-006), Fortify's login uses username + password.
 */

it('shows the login screen', function () {
    get(route('login'))->assertOk();
});

it('logs a user in with username and password', function () {
    $user = User::factory()->withPassword()->create();

    post(route('login.store'), [
        'username' => $user->username,
        'password' => 'password',
    ])->assertRedirect(route('dashboard', absolute: false));

    assertAuthenticatedAs($user);
});

it('refuses a wrong password', function () {
    $user = User::factory()->withPassword()->create();

    post(route('login.store'), [
        'username' => $user->username,
        'password' => 'wrong-password',
    ]);

    assertGuest();
});

it('logs a user out', function () {
    $user = User::factory()->create();

    actingAs($user)
        ->post(route('logout'))
        ->assertRedirect(route('home'));

    assertGuest();
});

it('throttles repeated login attempts', function () {
    $user = User::factory()->withPassword()->create();

    RateLimiter::increment(md5('login'.implode('|', [$user->username, '127.0.0.1'])), amount: 5);

    post(route('login.store'), [
        'username' => $user->username,
        'password' => 'wrong-password',
    ])->assertTooManyRequests();
});

it('no longer offers the removed starter kit features', function (string $uri) {
    get($uri)->assertNotFound();
})->with([
    'registration' => '/register',
    'password reset' => '/forgot-password',
    'email verification' => '/email/verify',
    'two-factor challenge' => '/two-factor-challenge',
    'profile settings' => '/settings/profile',
    'security settings' => '/settings/security',
]);
