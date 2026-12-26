<?php

use App\Enums\Role;
use App\Http\Middleware\ExpireIdleSessions;
use App\Models\Entry;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\Response;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;
use function Pest\Laravel\withCookie;

/*
 * A live reload runs next to the user's own request, so it only reads the
 * session: writing it would erase a refused save's messages (TDR-018, T-011).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    actingAs(User::factory()->create()->assignRole(Role::Staff));
    // Every request of a test is one browser's, with one session.
    withCookie(Session::getName(), Str::random(40));
});

/**
 * A request that knows only what the session stored, as in the app, where
 * each request loads it again.
 *
 * @return TestResponse<Response>
 */
function sessionRequest(string $method, string $url, bool $live = false): TestResponse
{
    Session::flush();

    $headers = $live ? [ExpireIdleSessions::LIVE_UPDATE_HEADER => '1'] : [];

    return $method === 'POST' ? post($url, [], $headers) : get($url, $headers);
}

it('leaves a refused save\'s message to the page it is meant for', function () {
    $list = route('entries.waiting');
    sessionRequest('GET', $list)->assertOk();

    sessionRequest('POST', route('entries.photo-numbers.store', Entry::factory()->create()))->assertRedirect($list);

    // The live reload lands between the save and the page that follows it.
    sessionRequest('GET', $list, live: true)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('errors', []));

    sessionRequest('GET', $list)
        ->assertInertia(fn (Assert $page) => $page->has('errors.photo_numbers'));
    // Shown once, as always.
    sessionRequest('GET', $list)
        ->assertInertia(fn (Assert $page) => $page->where('errors', []));
});

it('saves the session on every request but a live reload', function (string $method, bool $live, bool $saved) {
    Route::middleware('web')->match(['GET', 'POST'], '/_write', function () {
        session(['written' => true]);
    });
    Route::middleware('web')->get('/_read', fn () => ['written' => session()->has('written')]);

    sessionRequest($method, '/_write', $live)->assertOk();

    sessionRequest('GET', '/_read')->assertExactJson(['written' => $saved]);
})->with([
    'a live reload' => ['GET', true, false],
    'a page' => ['GET', false, true],
    // A live reload is always a GET, whatever a request's header says.
    'a save with the header' => ['POST', true, true],
]);
