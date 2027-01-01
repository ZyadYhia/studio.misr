<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Events\ActivityLog\ActivityRecorded;
use App\Events\PhotoNumbersAdded;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Event;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;
use Symfony\Component\HttpFoundation\Response;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * The "waiting for photo number" list and adding numbers from it (T-011;
 * PRD 02 D2-1 – D2-3, D2-12 – D2-16, D2-22 – D2-26, D2-39, D2-45, D2-49,
 * D2-50, D2-54; PRD 03 D3-24; TDR-011, TDR-018).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    Event::fake([PhotoNumbersAdded::class]);
    PhotoNumberPrefix::factory()->create(['value' => 'IMG_', 'is_default' => true]);
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_', 'is_default' => false]);
});

function waitingUser(Role|string $role = Role::Staff): User
{
    return User::factory()->create()->assignRole($role instanceof Role ? $role->value : $role);
}

/** An entry saved at this Cairo time. */
function waitingEntry(string $name, string $cairo, int $photos = 1, ?string $mobile = null): Entry
{
    return Entry::factory()->create([
        'name' => $name,
        'mobile' => $mobile,
        'photos_expected' => $photos,
        'created_at' => CarbonImmutable::parse($cairo, 'Africa/Cairo')->utc(),
    ]);
}

function numberOf(Entry $entry, string $number, ?CarbonImmutable $at = null): PhotoNumber
{
    return PhotoNumber::factory()->create([
        'entry_id' => $entry->id,
        'number' => $number,
        'full_number' => 'IMG_'.$number,
        'created_at' => $at ?? CarbonImmutable::now(),
    ]);
}

/**
 * The names on the list, in order.
 *
 * @param  array<string, mixed>  $query
 * @return list<string>
 */
function waitingNames(array $query = []): array
{
    $props = actingAs(waitingUser())
        ->get(route('entries.waiting', $query))
        ->assertOk()
        ->inertiaProps();
    $names = data_get($props, 'entries.*.name');

    return array_values(array_filter(is_array($names) ? $names : [], is_string(...)));
}

/**
 * @param  list<array{0: string, 1: string}>  $numbers  Prefix and number pairs.
 * @return TestResponse<Response>
 */
function addNumbers(Entry $entry, array $numbers, ?User $user = null): TestResponse
{
    return actingAs($user ?? waitingUser())
        ->from(route('entries.waiting'))
        ->post(route('entries.photo-numbers.store', $entry), [
            'photo_numbers' => array_map(fn (array $pair): array => ['prefix' => $pair[0], 'number' => $pair[1]], $numbers),
        ]);
}

describe('opening the list', function () {
    it('opens for staff, the owner and the super admin', function (Role $role) {
        actingAs(waitingUser($role))
            ->get(route('entries.waiting'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('entries/waiting/index')
                ->where('entries', [])
                ->where('total', 0)
                ->where('filters', ['search' => null, 'sort' => 'newest'])
                ->where('canSeeMobile', true)
                ->where('prefixes.0.value', 'IMG_')
                ->where('prefixes.0.isDefault', true)
                ->where('prefixes.1.isDefault', false)
                ->where('photoNumbersToday', []));
    })->with([Role::Staff, Role::StudioOwner, Role::SuperAdmin]);

    it('is refused without "Add photo number"', function () {
        RoleModel::findOrCreate('Reception')->syncPermissions([Permission::EnterCustomerData->value, Permission::MarkPrinted->value]);
        $user = waitingUser('Reception');
        $entry = Entry::factory()->create();

        actingAs($user)->get(route('entries.waiting'))->assertForbidden();
        addNumbers($entry, [['IMG_', '0482']], $user)->assertForbidden();

        expect(PhotoNumber::query()->count())->toBe(0);
    });

    it('keeps "عميل" on the customer form and saves nothing for it', function () {
        $entry = Entry::factory()->create();
        $client = waitingUser(Role::Client);

        actingAs($client)->get(route('entries.waiting'))->assertRedirect(route('entries.create'));
        addNumbers($entry, [['IMG_', '0482']], $client)->assertRedirect(route('entries.create'));

        expect(PhotoNumber::query()->count())->toBe(0);
    });

    it('sends a guest to the login page', function () {
        get(route('entries.waiting'))->assertRedirect(route('login'));
        post(route('entries.photo-numbers.store', Entry::factory()->create()))->assertRedirect(route('login'));
    });
});

describe('the list', function () {
    beforeEach(function () {
        travelTo(CarbonImmutable::parse('2026-12-17 12:30', 'Africa/Cairo'));
    });

    it('holds every entry missing a photo number, from all days, newest first', function () {
        waitingEntry('قديم', '2025-03-01 10:00');
        waitingEntry('امبارح', '2026-12-16 19:40');
        waitingEntry('النهاردة', '2026-12-17 12:04');
        numberOf(waitingEntry('كامل', '2026-12-17 12:10'), '0479');
        numberOf(waitingEntry('ناقص', '2026-12-17 11:58', photos: 3), '0480');

        expect(waitingNames())->toBe(['النهاردة', 'ناقص', 'امبارح', 'قديم']);
    });

    it('sorts by the time entered, newest or oldest first, newest by default', function () {
        waitingEntry('أول', '2026-12-17 09:00');
        waitingEntry('تالت', '2026-12-17 11:00');
        waitingEntry('تاني', '2026-12-17 10:00');

        expect(waitingNames(['sort' => 'oldest']))->toBe(['أول', 'تاني', 'تالت'])
            ->and(waitingNames(['sort' => 'newest']))->toBe(['تالت', 'تاني', 'أول'])
            ->and(waitingNames())->toBe(['تالت', 'تاني', 'أول'])
            ->and(waitingNames(['sort' => 'sideways']))->toBe(['تالت', 'تاني', 'أول']);
    });

    it('keeps entries saved at the same moment in the order they were saved', function () {
        waitingEntry('أول', '2026-12-17 09:00');
        waitingEntry('تاني', '2026-12-17 09:00');

        expect(waitingNames())->toBe(['تاني', 'أول'])
            ->and(waitingNames(['sort' => 'oldest']))->toBe(['أول', 'تاني']);
    });

    it('shows the name, extra info, Cairo time, last 4 mobile digits and the numbers added', function () {
        $entry = waitingEntry('مريم خالد', '2026-12-17 11:58', photos: 3, mobile: '01012344821');
        $entry->update(['extra_1' => 'مواليد 2008', 'extra_2' => 'KG2']);
        numberOf($entry, '0479');

        actingAs(waitingUser())
            ->get(route('entries.waiting'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('total', 1)
                ->where('entries', [[
                    'id' => $entry->id,
                    'name' => 'مريم خالد',
                    'info' => 'مواليد 2008',
                    'date' => '2026-12-17',
                    'time' => '11:58',
                    'isToday' => true,
                    'isYesterday' => false,
                    'isThisYear' => true,
                    'mobileEnding' => '4821',
                    'photosExpected' => 3,
                    'photoNumbers' => ['IMG_0479'],
                    'edit' => ['anyTime' => false, 'dataSecondsLeft' => null, 'numberSecondsLeft' => null],
                ]]));
    });

    it('shows extra info 2 when extra info 1 is empty, and no mobile when none was entered', function () {
        waitingEntry('زياد شريف', '2026-12-17 11:00')->update(['extra_2' => 'دفعة 2026']);
        waitingEntry('محمد علي', '2026-12-17 10:00');

        actingAs(waitingUser())
            ->get(route('entries.waiting'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('entries.0.info', 'دفعة 2026')
                ->where('entries.0.mobileEnding', null)
                ->where('entries.1.info', null));
    });

    it('counts days in Cairo time and marks an earlier year', function (string $cairo, string $date, bool $today, bool $yesterday, bool $thisYear) {
        waitingEntry('يوسف', $cairo);

        actingAs(waitingUser())
            ->get(route('entries.waiting'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('entries.0.date', $date)
                ->where('entries.0.isToday', $today)
                ->where('entries.0.isYesterday', $yesterday)
                ->where('entries.0.isThisYear', $thisYear));
    })->with([
        'first minute of today' => ['2026-12-17 00:00', '2026-12-17', true, false, true],
        'last minute of yesterday' => ['2026-12-16 23:59', '2026-12-16', false, true, true],
        'two days ago' => ['2026-12-15 13:05', '2026-12-15', false, false, true],
        'last year' => ['2025-12-31 23:59', '2025-12-31', false, false, false],
        'first minute of this year' => ['2026-01-01 00:00', '2026-01-01', false, false, true],
    ]);

    it('finds entries by part of the name or the mobile, and still counts everyone', function () {
        waitingEntry('محمد علي', '2026-12-17 11:00', mobile: '01012340917');
        waitingEntry('محمد علي', '2026-12-17 10:00', mobile: '01112343306');
        waitingEntry('سلمى محمد', '2026-12-17 09:00');

        expect(waitingNames(['search' => 'علي']))->toHaveCount(2)
            ->and(waitingNames(['search' => ' محمد ', 'sort' => 'oldest']))->toBe(['سلمى محمد', 'محمد علي', 'محمد علي'])
            ->and(waitingNames(['search' => '3306']))->toHaveCount(1)
            ->and(waitingNames(['search' => '0111']))->toHaveCount(1)
            ->and(waitingNames(['search' => 'نادر']))->toBe([])
            ->and(waitingNames(['search' => '%']))->toBe([])
            ->and(waitingNames(['search' => '_']))->toBe([]);

        actingAs(waitingUser())
            ->get(route('entries.waiting', ['search' => '3306', 'sort' => 'oldest']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('total', 3)
                ->where('filters', ['search' => '3306', 'sort' => 'oldest']));
    });

    it('finds a name whatever its hamzas and vowel marks', function (string $saved, string $typed) {
        waitingEntry($saved, '2026-12-17 11:00');

        expect(waitingNames(['search' => $typed]))->toBe([$saved]);
    })->with([['أحمد', 'احمد'], ['آية', 'ايه'], ['مصطفي', 'مصطفى'], ['محمد', 'مُحمّد']]);

    it('ignores a search that is not text', function () {
        waitingEntry('يوسف', '2026-12-17 11:00');

        expect(waitingNames(['search' => ['x']]))->toBe(['يوسف']);
    });

    it('gives the full numbers used today, a Cairo day', function () {
        $entry = Entry::factory()->create(['photos_expected' => 5]);
        numberOf($entry, '0001', CarbonImmutable::parse('2026-12-16 23:59', 'Africa/Cairo')->utc());
        numberOf($entry, '0002', CarbonImmutable::parse('2026-12-17 00:00', 'Africa/Cairo')->utc());

        actingAs(waitingUser())
            ->get(route('entries.waiting'))
            ->assertInertia(fn (Assert $page) => $page->where('photoNumbersToday', ['IMG_0002']));
    });

    it('has no default prefix once the default is gone (D2-39)', function () {
        PhotoNumberPrefix::query()->where('value', 'IMG_')->delete();

        actingAs(waitingUser())
            ->get(route('entries.waiting'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('prefixes', 1)
                ->where('prefixes.0.isDefault', false));
    });
});

describe('without "See customer mobile" (D2-54 g)', function () {
    beforeEach(function () {
        travelTo(CarbonImmutable::parse('2026-12-17 12:30', 'Africa/Cairo'));
        RoleModel::findOrCreate('Photographer')->syncPermissions([Permission::AddPhotoNumber->value]);
    });

    it('sends no mobile', function () {
        waitingEntry('يوسف', '2026-12-17 11:00', mobile: '01012344821');

        actingAs(waitingUser('Photographer'))
            ->get(route('entries.waiting'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('canSeeMobile', false)
                ->where('entries.0.name', 'يوسف')
                ->where('entries.0.mobileEnding', null))
            ->assertDontSee('4821');
    });

    it('finds by the name and never by the mobile', function () {
        waitingEntry('أحمد علي', '2026-12-17 11:00', mobile: '01112343306');
        waitingEntry('سلمى', '2026-12-17 10:00', mobile: '01012340917');
        $user = waitingUser('Photographer');
        $found = fn (string $search): mixed => data_get(
            actingAs($user)->get(route('entries.waiting', ['search' => $search]))->assertOk()->inertiaProps(),
            'entries.*.name',
        );

        expect($found('3306'))->toBe([])
            ->and($found('01112343306'))->toBe([])
            ->and($found('احمد'))->toBe(['أحمد علي']);
    });

    it('sends no mobile with the latest numbers after a refused save', function () {
        $entry = waitingEntry('يوسف', '2026-12-17 11:00', mobile: '01012344821');
        numberOf($entry, '0479');

        addNumbers($entry, [['IMG_', '0482']], waitingUser('Photographer'))
            ->assertSessionHasErrors('photo_numbers')
            ->assertInertiaFlash('waitingEntry.photoNumbers', ['IMG_0479'])
            ->assertInertiaFlash('waitingEntry.mobileEnding', null);

        addNumbers($entry, [['IMG_', '0482']])
            ->assertInertiaFlash('waitingEntry.mobileEnding', '4821');
    });
});

describe('adding photo numbers', function () {
    it('saves the number as typed and the entry leaves the list', function (Role $role) {
        $entry = Entry::factory()->create();
        $user = waitingUser($role);

        addNumbers($entry, [['DSC_', '0045']], $user)
            ->assertRedirect(route('entries.waiting'))
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('toast', ['type' => 'success', 'message' => 'تم الحفظ — انتقل إلى «جاهز للطباعة»']);

        $number = PhotoNumber::query()->sole();
        expect($number->entry_id)->toBe($entry->id)
            ->and($number->prefix)->toBe('DSC_')
            ->and($number->number)->toBe('0045')
            ->and($number->full_number)->toBe('DSC_0045')
            ->and($number->assigned_by)->toBe($user->id)
            ->and(waitingNames())->toBe([]);
    })->with([Role::Staff, Role::StudioOwner, Role::SuperAdmin]);

    it('keeps an entry with several photos until its last number', function () {
        $entry = Entry::factory()->create(['photos_expected' => 3, 'version' => 1]);

        addNumbers($entry, [['IMG_', '0479']])
            ->assertInertiaFlash('toast.message', 'تم الحفظ — متبقي 2 رقم');
        expect(waitingNames())->toHaveCount(1);

        addNumbers($entry, [['IMG_', '0480'], ['IMG_', '0481']])
            ->assertInertiaFlash('toast.message', 'تم الحفظ — انتقل إلى «جاهز للطباعة»');
        expect(waitingNames())->toBe([])
            ->and(PhotoNumber::query()->orderBy('id')->pluck('full_number')->all())->toBe(['IMG_0479', 'IMG_0480', 'IMG_0481'])
            // +1 per save, however many numbers it added (D2-37).
            ->and($entry->refresh()->version)->toBe(3);
    });

    it('refuses more numbers than the entry still needs and sends its latest numbers', function () {
        $entry = Entry::factory()->create(['photos_expected' => 3]);
        numberOf($entry, '0479');
        numberOf($entry, '0480');

        addNumbers($entry, [['IMG_', '0481'], ['IMG_', '0482']])
            ->assertRedirect(route('entries.waiting'))
            ->assertSessionHasErrors(['photo_numbers' => 'حد تاني ضاف أرقام للعميل ده. راجع الأرقام وحاول تاني.'])
            ->assertInertiaFlash('waitingEntry.photoNumbers', ['IMG_0479', 'IMG_0480'])
            ->assertInertiaFlash('waitingEntry.id', $entry->id)
            ->assertInertiaFlashMissing('toast');

        expect(PhotoNumber::query()->count())->toBe(2)
            ->and(Activity::query()->count())->toBe(0);
        Event::assertNotDispatched(PhotoNumbersAdded::class);
    });

    it('sends the latest numbers of an entry that is already complete', function () {
        $entry = Entry::factory()->create();
        numberOf($entry, '0479');

        addNumbers($entry, [['IMG_', '0482']])
            ->assertSessionHasErrors('photo_numbers')
            ->assertInertiaFlash('waitingEntry.photoNumbers', ['IMG_0479']);
    });

    it('saves a number already used today', function () {
        numberOf(Entry::factory()->create(), '0482');
        $entry = Entry::factory()->create();

        addNumbers($entry, [['IMG_', '0482']])->assertSessionHasNoErrors();

        expect($entry->photoNumbers()->sole()->full_number)->toBe('IMG_0482');
    });

    it('refuses a number part that is not English digits', function (string $number) {
        addNumbers(Entry::factory()->create(), [['IMG_', $number]])
            ->assertSessionHasErrors(['photo_numbers.0.number' => 'اكتب الأرقام بالإنجليزي (0–9)']);

        expect(PhotoNumber::query()->count())->toBe(0);
    })->with(['٠٤٨٢', '04 82', 'A12', '']);

    it('refuses a missing prefix or one that is not in the settings', function (string $prefix) {
        addNumbers(Entry::factory()->create(), [[$prefix, '0482']])
            ->assertSessionHasErrors(['photo_numbers.0.prefix' => 'اختار البادئة']);

        expect(PhotoNumber::query()->count())->toBe(0);
    })->with(['', 'XYZ_']);

    it('refuses a save with no number', function () {
        addNumbers(Entry::factory()->create(), [])->assertSessionHasErrors('photo_numbers');
    });

    it('answers an entry that does not exist with a 404', function () {
        actingAs(waitingUser())->post('/entries/999/photo-numbers')->assertNotFound();
    });
});

describe('history and live updates', function () {
    it('logs every photo number added', function () {
        $entry = Entry::factory()->create(['photos_expected' => 2]);
        $user = waitingUser();

        addNumbers($entry, [['IMG_', '0482'], ['DSC_', '0001']], $user)->assertSessionHasNoErrors();

        $activities = Activity::query()->orderBy('id')->get();
        expect($activities->pluck('event')->all())->toBe(['photo_number.added', 'photo_number.added'])
            ->and($activities->every(fn (Activity $activity) => $activity->subject?->is($entry) && $activity->causer?->is($user)))->toBeTrue()
            ->and($activities->map(fn (Activity $activity) => $activity->attribute_changes?->get('attributes'))->all())
            ->toBe([['full_number' => 'IMG_0482'], ['full_number' => 'DSC_0001']]);
    });

    it('sends one history event per save, with every row', function () {
        Event::fake([ActivityRecorded::class]);
        $entry = Entry::factory()->create(['photos_expected' => 3]);

        addNumbers($entry, [['IMG_', '0482'], ['IMG_', '0483'], ['IMG_', '0484']])->assertSessionHasNoErrors();

        $ids = Activity::query()->where('event', 'photo_number.added')->orderBy('id')->pluck('id')->all();
        expect($ids)->toHaveCount(3);
        Event::assertDispatchedTimes(ActivityRecorded::class, 1);
        Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->broadcastWith() === ['ids' => $ids]);
    });

    it('sends one live update per save, with the entry only', function () {
        $entry = Entry::factory()->create(['photos_expected' => 2]);

        addNumbers($entry, [['IMG_', '0482'], ['IMG_', '0483']])->assertSessionHasNoErrors();

        Event::assertDispatchedTimes(PhotoNumbersAdded::class, 1);
        Event::assertDispatched(
            PhotoNumbersAdded::class,
            fn (PhotoNumbersAdded $event) => $event->broadcastAs() === 'photo_number.added'
                && $event->broadcastOn()->name === 'private-entries'
                && $event->broadcastWith() === ['ids' => [$entry->id]],
        );
    });
});
