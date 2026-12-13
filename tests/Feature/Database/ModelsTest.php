<?php

use App\Enums\Locale;
use App\Enums\PrintAction;
use App\Enums\PrintStatus;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\PrintEvent;
use App\Models\Session;
use App\Models\SystemStatus;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

/*
 * Every relationship in schema.md's relationship table (T-003).
 */

it('links users to the entries they created', function () {
    $user = User::factory()->create();
    $entry = Entry::factory()->for($user, 'creator')->create();

    expect($user->entries->modelKeys())->toBe([$entry->id])
        ->and($entry->creator?->is($user))->toBeTrue();
});

it('links users to the photo numbers they added', function () {
    $user = User::factory()->create();
    $photoNumber = PhotoNumber::factory()->for($user, 'assigner')->create();

    expect($user->photoNumbers->modelKeys())->toBe([$photoNumber->id])
        ->and($photoNumber->assigner?->is($user))->toBeTrue();
});

it('links users to their print events', function () {
    $user = User::factory()->create();
    $event = PrintEvent::factory()->for($user)->create();

    expect($user->printEvents->modelKeys())->toBe([$event->id])
        ->and($event->user?->is($user))->toBeTrue();
});

it('links users to their sessions', function () {
    $user = User::factory()->create();
    DB::table('sessions')->insert([
        'id' => 'session-1',
        'user_id' => $user->id,
        'payload' => '',
        'last_activity' => now()->getTimestamp(),
    ]);

    expect($user->sessions->modelKeys())->toBe(['session-1'])
        ->and(Session::query()->findOrFail('session-1')->user?->is($user))->toBeTrue();
});

it('gives users roles, and roles permissions', function () {
    $user = User::factory()->create();
    $role = Role::create(['name' => 'staff']);
    $permission = Permission::create(['name' => 'entries.create']);

    $role->givePermissionTo($permission);
    $user->assignRole($role);

    expect($user->roles->modelKeys())->toBe([$role->id])
        ->and($role->permissions->modelKeys())->toBe([$permission->id])
        ->and($user->hasPermissionTo('entries.create'))->toBeTrue();
});

it('links users and entries to the activity log', function () {
    $user = User::factory()->create();
    $entry = Entry::factory()->create();

    activity()->causedBy($user)->performedOn($entry)->log('updated');
    $activity = Activity::query()->sole();

    expect($user->activitiesAsCauser->modelKeys())->toBe([$activity->id])
        ->and($entry->activities->modelKeys())->toBe([$activity->id]);
});

it('links entries to their photo numbers and print events', function () {
    $entry = Entry::factory()->create(['photos_expected' => 2]);
    $photoNumbers = PhotoNumber::factory()->count(2)->for($entry)->create();
    $event = PrintEvent::factory()->for($entry)->create();

    expect($entry->photoNumbers->modelKeys())->toEqualCanonicalizing($photoNumbers->modelKeys())
        ->and($entry->printEvents->modelKeys())->toBe([$event->id])
        ->and($photoNumbers->first()?->entry?->is($entry))->toBeTrue()
        ->and($event->entry?->is($entry))->toBeTrue();
});

/*
 * Deletes are refused (schema.md §3: every foreign key is RESTRICT).
 */

it('refuses to delete a user who is referenced', function (string $by) {
    $user = User::factory()->create();

    match ($by) {
        'entry' => Entry::factory()->for($user, 'creator')->create(),
        'photo number' => PhotoNumber::factory()->for($user, 'assigner')->create(),
        'print event' => PrintEvent::factory()->for($user)->create(),
        default => throw new LogicException("Unknown reference [{$by}]."),
    };

    expect(fn () => $user->delete())->toThrow(QueryException::class)
        ->and(User::query()->find($user->id))->not->toBeNull();
})->with(['entry', 'photo number', 'print event']);

it('refuses to delete an entry that is referenced', function (string $by) {
    $entry = Entry::factory()->create();

    match ($by) {
        'photo number' => PhotoNumber::factory()->for($entry)->create(),
        'print event' => PrintEvent::factory()->for($entry)->create(),
        default => throw new LogicException("Unknown reference [{$by}]."),
    };

    expect(fn () => $entry->delete())->toThrow(QueryException::class)
        ->and(Entry::query()->find($entry->id))->not->toBeNull();
})->with(['photo number', 'print event']);

/*
 * Defaults and casts.
 */

it('applies the column defaults', function () {
    $user = User::query()->create(['name' => 'أحمد', 'username' => 'ahmed'])->refresh();
    $entry = Entry::query()->create(['name' => 'محمد', 'created_by' => $user->id])->refresh();
    $prefix = PhotoNumberPrefix::query()->create(['value' => 'IMG_'])->refresh();

    expect($user->locale)->toBe(Locale::Arabic)
        ->and($user->theme)->toBeNull()
        ->and($user->is_active)->toBeTrue()
        ->and($user->failed_login_attempts)->toBe(0)
        ->and($user->locked_until)->toBeNull()
        ->and($entry->photos_expected)->toBe(1)
        ->and($entry->print_status)->toBe(PrintStatus::NotPrinted)
        ->and($entry->version)->toBe(1)
        ->and($prefix->is_default)->toBeFalse();
});

it('stores the PIN and password hashed', function () {
    $user = User::factory()->create(['pin' => '4321', 'password' => 'secret-password'])->refresh();

    expect($user->pin)->not->toBe('4321')
        ->and(Hash::check('4321', $user->pin ?? ''))->toBeTrue()
        ->and(Hash::check('secret-password', $user->password ?? ''))->toBeTrue();
});

it('casts print actions and system status values', function () {
    $event = PrintEvent::factory()->unprinted()->create()->refresh();
    $status = SystemStatus::factory()->create([
        'key' => 'last_backup',
        'value' => ['status' => 'failed', 'pending_upload' => true],
    ])->refresh();

    expect($event->action)->toBe(PrintAction::Unprinted)
        ->and($event->created_at)->not->toBeNull()
        ->and($status->value)->toBe(['status' => 'failed', 'pending_upload' => true]);
});

it('stores timestamps in UTC', function () {
    Carbon::setTestNow(Carbon::parse('2026-07-01 15:30:00', 'Africa/Cairo'));

    $entry = Entry::factory()->create();

    expect(DB::table('entries')->where('id', $entry->id)->value('created_at'))
        ->toBe('2026-07-01 12:30:00');

    Carbon::setTestNow();
});

it('has a factory for every project model', function () {
    expect(User::factory()->create())->toBeInstanceOf(User::class)
        ->and(Entry::factory()->create())->toBeInstanceOf(Entry::class)
        ->and(PhotoNumber::factory()->create())->toBeInstanceOf(PhotoNumber::class)
        ->and(PhotoNumberPrefix::factory()->create())->toBeInstanceOf(PhotoNumberPrefix::class)
        ->and(PrintEvent::factory()->create())->toBeInstanceOf(PrintEvent::class)
        ->and(SystemStatus::factory()->create())->toBeInstanceOf(SystemStatus::class);
});
