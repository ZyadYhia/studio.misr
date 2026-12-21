<?php

use App\Enums\Role;
use App\Events\PhotoNumberPrefixesChanged;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Event;
use Spatie\Activitylog\Models\Activity;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\delete;
use function Pest\Laravel\patch;
use function Pest\Laravel\post;
use function Pest\Laravel\put;
use function Pest\Laravel\seed;

/*
 * Managing the photo number prefixes (T-009; PRD 02 D2-19, D2-22 – D2-26,
 * D2-38 – D2-40; TDR-011, TDR-018).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    Event::fake([PhotoNumberPrefixesChanged::class]);
});

function settingsManager(Role $role = Role::StudioOwner): User
{
    return User::factory()->create()->assignRole($role);
}

it('adds a prefix with any characters, logs it and broadcasts it', function (Role $role) {
    $user = settingsManager($role);

    actingAs($user)
        ->from(route('photo-number-prefixes.index'))
        ->post(route('photo-number-prefixes.store'), ['value' => 'ص ٣-#/_'])
        ->assertRedirect(route('photo-number-prefixes.index'))
        ->assertSessionHasNoErrors();

    $prefix = PhotoNumberPrefix::query()->sole();
    expect($prefix->value)->toBe('ص ٣-#/_')
        ->and($prefix->is_default)->toBeFalse();

    $activity = Activity::query()->sole();
    expect($activity->event)->toBe('photo_number_prefix.created')
        ->and($activity->causer?->is($user))->toBeTrue()
        ->and($activity->subject?->is($prefix))->toBeTrue()
        ->and($activity->attribute_changes?->get('attributes'))->toBe(['value' => 'ص ٣-#/_']);

    Event::assertDispatched(
        PhotoNumberPrefixesChanged::class,
        fn (PhotoNumberPrefixesChanged $event) => $event->ids === [$prefix->id]
            && $event->broadcastAs() === 'prefixes.changed'
            && $event->broadcastOn()->name === 'private-settings',
    );
})->with([Role::StudioOwner, Role::SuperAdmin]);

it('refuses an empty or duplicate prefix', function () {
    PhotoNumberPrefix::factory()->create(['value' => 'IMG_']);

    actingAs(settingsManager())
        ->post(route('photo-number-prefixes.store'), ['value' => 'IMG_'])
        ->assertSessionHasErrors(['value' => __('settings.prefixes.duplicate')]);

    actingAs(settingsManager())
        ->post(route('photo-number-prefixes.store'), ['value' => '   '])
        ->assertSessionHasErrors(['value' => __('settings.prefixes.required')]);

    expect(PhotoNumberPrefix::query()->count())->toBe(1)
        ->and(Activity::query()->count())->toBe(0);
    Event::assertNotDispatched(PhotoNumberPrefixesChanged::class);
});

it('changes a prefix value and logs old and new', function () {
    $prefix = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);

    actingAs(settingsManager())
        ->patch(route('photo-number-prefixes.update', $prefix->id), ['value' => 'DSC_'])
        ->assertSessionHasNoErrors();

    expect($prefix->refresh()->value)->toBe('DSC_')
        ->and($prefix->is_default)->toBeTrue();

    $activity = Activity::query()->sole();
    expect($activity->event)->toBe('photo_number_prefix.updated')
        ->and($activity->attribute_changes?->get('old'))->toBe(['value' => 'IMG_'])
        ->and($activity->attribute_changes?->get('attributes'))->toBe(['value' => 'DSC_']);

    Event::assertDispatched(PhotoNumberPrefixesChanged::class);
});

it('refuses changing a prefix into another existing one, in the edit error bag', function () {
    $prefix = PhotoNumberPrefix::factory()->create(['value' => 'IMG_']);
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

    actingAs(settingsManager())
        ->patch(route('photo-number-prefixes.update', $prefix->id), ['value' => 'DSC_'])
        ->assertSessionHasErrorsIn('edit', ['value' => __('settings.prefixes.duplicate')]);

    expect($prefix->refresh()->value)->toBe('IMG_');
});

it('saves a prefix unchanged without logging or broadcasting', function () {
    $prefix = PhotoNumberPrefix::factory()->create(['value' => 'IMG_']);

    actingAs(settingsManager())
        ->patch(route('photo-number-prefixes.update', $prefix->id), ['value' => 'IMG_'])
        ->assertSessionHasNoErrors();

    expect(Activity::query()->count())->toBe(0);
    Event::assertNotDispatched(PhotoNumberPrefixesChanged::class);
});

it('removes a prefix and logs it', function () {
    $prefix = PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);
    PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);

    actingAs(settingsManager())
        ->delete(route('photo-number-prefixes.destroy', $prefix->id))
        ->assertSessionHasNoErrors();

    expect(PhotoNumberPrefix::query()->pluck('value')->all())->toBe(['IMG_']);

    $activity = Activity::query()->sole();
    expect($activity->event)->toBe('photo_number_prefix.deleted')
        ->and($activity->attribute_changes?->get('old'))->toBe(['value' => 'DSC_', 'is_default' => false]);

    Event::assertDispatched(PhotoNumberPrefixesChanged::class);
});

it('refuses to remove the last prefix with a message', function () {
    $prefix = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);

    actingAs(settingsManager())
        ->delete(route('photo-number-prefixes.destroy', $prefix->id))
        ->assertSessionHasErrors(['last' => __('settings.prefixes.last')]);

    expect(PhotoNumberPrefix::query()->count())->toBe(1)
        ->and(Activity::query()->count())->toBe(0);
    Event::assertNotDispatched(PhotoNumberPrefixesChanged::class);
});

it('leaves no default after the default is removed while others exist', function () {
    $default = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

    actingAs(settingsManager())
        ->delete(route('photo-number-prefixes.destroy', $default->id))
        ->assertSessionHasNoErrors();

    expect(PhotoNumberPrefix::query()->where('is_default', true)->exists())->toBeFalse()
        ->and(Activity::query()->sole()->attribute_changes?->get('old'))->toBe(['value' => 'IMG_', 'is_default' => true]);
});

it('marks a new default and unmarks the previous one', function () {
    $old = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);
    $new = PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

    actingAs(settingsManager())
        ->put(route('photo-number-prefixes.default', $new->id))
        ->assertSessionHasNoErrors();

    expect($new->refresh()->is_default)->toBeTrue()
        ->and($old->refresh()->is_default)->toBeFalse()
        ->and(PhotoNumberPrefix::query()->where('is_default', true)->count())->toBe(1);

    $activity = Activity::query()->sole();
    expect($activity->event)->toBe('photo_number_prefix.default_set')
        ->and($activity->attribute_changes?->get('old'))->toBe(['default' => 'IMG_'])
        ->and($activity->attribute_changes?->get('attributes'))->toBe(['default' => 'DSC_']);

    Event::assertDispatched(
        PhotoNumberPrefixesChanged::class,
        fn (PhotoNumberPrefixesChanged $event) => $event->ids === [$old->id, $new->id],
    );
});

it('marks a default when there is none', function () {
    $prefix = PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

    actingAs(settingsManager())
        ->put(route('photo-number-prefixes.default', $prefix->id))
        ->assertSessionHasNoErrors();

    expect($prefix->refresh()->is_default)->toBeTrue()
        ->and(Activity::query()->sole()->attribute_changes?->get('old'))->toBe(['default' => null]);
});

it('never changes saved photo numbers when a prefix is changed or removed', function () {
    $img = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);
    $dsc = PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);
    $saved = PhotoNumber::factory()->create(['prefix' => 'IMG_', 'number' => '0045', 'full_number' => 'IMG_0045']);
    $other = PhotoNumber::factory()->create(['prefix' => 'DSC_', 'number' => '12', 'full_number' => 'DSC_12']);

    actingAs(settingsManager());
    patch(route('photo-number-prefixes.update', $img->id), ['value' => 'PIC_'])->assertSessionHasNoErrors();
    delete(route('photo-number-prefixes.destroy', $dsc->id))->assertSessionHasNoErrors();

    expect($saved->refresh()->only(['prefix', 'number', 'full_number']))
        ->toBe(['prefix' => 'IMG_', 'number' => '0045', 'full_number' => 'IMG_0045'])
        ->and($other->refresh()->only(['prefix', 'number', 'full_number']))
        ->toBe(['prefix' => 'DSC_', 'number' => '12', 'full_number' => 'DSC_12']);
});

it('refuses every change to users without the settings permission', function () {
    $prefix = PhotoNumberPrefix::factory()->default()->create(['value' => 'IMG_']);
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

    actingAs(settingsManager(Role::Staff));

    post(route('photo-number-prefixes.store'), ['value' => 'NEW_'])->assertForbidden();
    patch(route('photo-number-prefixes.update', $prefix->id), ['value' => 'NEW_'])->assertForbidden();
    put(route('photo-number-prefixes.default', $prefix->id))->assertForbidden();
    delete(route('photo-number-prefixes.destroy', $prefix->id))->assertForbidden();

    expect(PhotoNumberPrefix::query()->count())->toBe(2)
        ->and($prefix->refresh()->value)->toBe('IMG_')
        ->and(Activity::query()->count())->toBe(0);
});

it('sends guests to the login page', function () {
    post(route('photo-number-prefixes.store'), ['value' => 'NEW_'])->assertRedirect(route('login'));
});

it('answers 404 for a prefix that does not exist', function () {
    actingAs(settingsManager())
        ->put(route('photo-number-prefixes.default', 999))
        ->assertNotFound();
});
