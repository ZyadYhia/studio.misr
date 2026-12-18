<?php

use App\Enums\BroadcastChannel;
use App\Enums\Permission;
use App\Enums\Role;
use App\Enums\Screen;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Testing\TestResponse;
use Spatie\Permission\Models\Role as RoleModel;
use Symfony\Component\HttpFoundation\Response;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;

/*
 * Private live-update channels, authorised by permission (TDR-018 channel
 * table, PRD 03). Runs against the real Reverb broadcaster's auth endpoint.
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);

    config([
        'broadcasting.default' => 'reverb',
        'broadcasting.connections.reverb.key' => 'test-key',
        'broadcasting.connections.reverb.secret' => 'test-secret',
        'broadcasting.connections.reverb.app_id' => 'test-app',
    ]);

    // Channels are registered on the broadcaster that is the default when the
    // routes load; register them again on the Reverb one set above.
    require base_path('routes/channels.php');
});

/**
 * @return TestResponse<Response>
 */
function joinChannel(BroadcastChannel $channel): TestResponse
{
    return post('/broadcasting/auth', [
        'socket_id' => '1234.5678',
        'channel_name' => 'private-'.$channel->value,
    ]);
}

/**
 * Who may join each channel (TDR-018 table × PRD 03 permission table).
 * The "عميل" account is left out: it never reaches the channel check (see
 * the test below).
 *
 * @return array<string, array{Role, BroadcastChannel, bool}>
 */
function channelAccessTable(): array
{
    $allowed = [
        Role::SuperAdmin->value => BroadcastChannel::cases(),
        Role::StudioOwner->value => [
            BroadcastChannel::Entries,
            BroadcastChannel::Accounts,
            BroadcastChannel::Settings,
            BroadcastChannel::BackupStatus,
            BroadcastChannel::History,
        ],
        Role::Staff->value => [BroadcastChannel::Entries, BroadcastChannel::Settings],
    ];

    $cases = [];

    foreach (Role::cases() as $role) {
        if ($role === Role::Client) {
            continue;
        }

        foreach (BroadcastChannel::cases() as $channel) {
            $cases["{$role->value} on {$channel->value}"] = [
                $role,
                $channel,
                in_array($channel, $allowed[$role->value], true),
            ];
        }
    }

    return $cases;
}

it('authorises each built-in role only on the channels its permissions allow', function (Role $role, BroadcastChannel $channel, bool $allowed) {
    actingAs(User::factory()->create()->assignRole($role));

    $response = joinChannel($channel);

    $allowed ? $response->assertOk()->assertJsonStructure(['auth']) : $response->assertForbidden();
})->with(channelAccessTable());

// The tablet lock (KeepTabletOnCustomerForm, T-021) sends the "عميل" account
// back to the customer form from every other route, the channel auth endpoint
// included, so it is refused before any channel is checked and never gets an
// auth signature.
it('refuses the "عميل" account on every channel', function () {
    actingAs(User::factory()->create()->assignRole(Role::Client));

    foreach (BroadcastChannel::cases() as $channel) {
        joinChannel($channel)->assertRedirect(route(Screen::CustomerEntry->value));
    }
});

it('authorises by permission, not role name, for a role created later', function () {
    $role = RoleModel::create(['name' => 'printing_reviewer'])
        ->givePermissionTo(Permission::ViewPrintingReport->value);

    actingAs(User::factory()->create()->assignRole($role));

    joinChannel(BroadcastChannel::Entries)->assertOk();
    joinChannel(BroadcastChannel::Settings)->assertForbidden();
    joinChannel(BroadcastChannel::History)->assertForbidden();
});

it('refuses guests', function () {
    joinChannel(BroadcastChannel::Entries)->assertForbidden();
});

it('has no channel other than the six data areas', function () {
    $registered = array_keys(Broadcast::getChannels()->all());

    expect($registered)->toEqualCanonicalizing(array_map(
        fn (BroadcastChannel $channel): string => $channel->value,
        BroadcastChannel::cases(),
    ));
});
