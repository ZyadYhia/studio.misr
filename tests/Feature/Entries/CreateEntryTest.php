<?php

use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Enums\ActivityGroup;
use App\Enums\Permission;
use App\Enums\PrintStatus;
use App\Enums\Role;
use App\Events\ActivityLog\ActivityRecorded;
use App\Events\EntryCreated;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Event;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * The customer form on the tablet and the staff PC (T-010; PRD 01 D1-2 –
 * D1-38; PRD 02 D2-3, D2-16, D2-23, D2-49, D2-50; PRD 03 D3-8, D3-24;
 * TDR-011, TDR-018).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    Event::fake([EntryCreated::class]);
    PhotoNumberPrefix::factory()->create(['value' => 'IMG_', 'is_default' => true]);
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_', 'is_default' => false]);
});

function entryUser(Role|string $role = Role::Staff): User
{
    return User::factory()->create()->assignRole($role instanceof Role ? $role->value : $role);
}

/**
 * A role created later (PRD 03 D3-37) with exactly these permissions.
 *
 * @param  list<Permission>  $permissions
 */
function entryRole(string $name, array $permissions): string
{
    RoleModel::findOrCreate($name)
        ->syncPermissions(array_map(fn (Permission $permission): string => $permission->value, $permissions));

    return $name;
}

/**
 * One caption's fields.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function caption(array $overrides = []): array
{
    return [
        'name' => 'يوسف أحمد عبد الرحمن',
        'mobile' => '01012344821',
        'extra_1' => 'الصف الثالث الثانوي',
        'extra_2' => '',
        ...$overrides,
    ];
}

/**
 * A save of the form with one caption.
 *
 * @param  array<string, mixed>  $overrides  Fields of the one caption.
 * @return array<string, mixed>
 */
function oneCaption(array $overrides = [], int $photos = 1): array
{
    return ['photos' => $photos, 'mode' => 'same', 'captions' => [caption($overrides)]];
}

describe('opening the form', function () {
    it('opens for "عميل" with the tablet layout and no photo number part', function () {
        actingAs(entryUser(Role::Client))
            ->get(route('entries.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('entries/create')
                ->where('navigation.tablet', true)
                ->where('canAddPhotoNumbers', false)
                ->where('prefixes', [])
                ->where('photoNumbersToday', []));
    });

    it('opens the staff version with the prefixes, the default first', function (Role $role) {
        actingAs(entryUser($role))
            ->get(route('entries.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('entries/create')
                ->where('navigation.tablet', false)
                ->where('canAddPhotoNumbers', true)
                ->where('prefixes.0.value', 'IMG_')
                ->where('prefixes.0.isDefault', true)
                ->where('prefixes.1.value', 'DSC_'));
    })->with([Role::Staff, Role::StudioOwner, Role::SuperAdmin]);

    it('hides the photo number part without "Add photo number"', function () {
        $role = entryRole('Reception', [Permission::EnterCustomerData]);

        actingAs(entryUser($role))
            ->get(route('entries.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('canAddPhotoNumbers', false)
                ->where('prefixes', [])
                ->where('photoNumbersToday', []));
    });

    it('is refused without "Enter customer data"', function () {
        $role = entryRole('Printing only', [Permission::MarkPrinted]);

        actingAs(entryUser($role))->get(route('entries.create'))->assertForbidden();
        actingAs(entryUser($role))->post(route('entries.store'), oneCaption())->assertForbidden();

        expect(Entry::query()->count())->toBe(0);
    });

    it('sends a guest to the login page', function () {
        get(route('entries.create'))->assertRedirect(route('login'));
        post(route('entries.store'), oneCaption())->assertRedirect(route('login'));
    });
});

describe('saving', function () {
    it('saves one caption for one photo, ready for the photo number step', function (Role $role) {
        $user = entryUser($role);

        actingAs($user)
            ->from(route('entries.create'))
            ->post(route('entries.store'), oneCaption())
            ->assertRedirect(route('entries.create'))
            ->assertSessionHasNoErrors();

        $entry = Entry::query()->sole();
        expect($entry->name)->toBe('يوسف أحمد عبد الرحمن')
            ->and($entry->mobile)->toBe('01012344821')
            ->and($entry->extra_1)->toBe('الصف الثالث الثانوي')
            ->and($entry->extra_2)->toBeNull()
            ->and($entry->photos_expected)->toBe(1)
            ->and($entry->version)->toBe(1)
            ->and($entry->created_by)->toBe($user->id)
            ->and(PhotoNumber::query()->count())->toBe(0);
    })->with(['the "عميل" tablet' => Role::Client, 'staff' => Role::Staff]);

    it('saves an entry without a mobile', function () {
        actingAs(entryUser())->post(route('entries.store'), oneCaption(['mobile' => '']))->assertSessionHasNoErrors();

        expect(Entry::query()->sole()->mobile)->toBeNull();
    });

    it('saves the same caption for several photos as one entry', function () {
        actingAs(entryUser(Role::Client))
            ->post(route('entries.store'), oneCaption(photos: 4))
            ->assertSessionHasNoErrors();

        expect(Entry::query()->sole()->photos_expected)->toBe(4);
    });

    it('saves a different caption per photo as one entry per photo, in order', function () {
        actingAs(entryUser(Role::Client))
            ->post(route('entries.store'), [
                'photos' => 3,
                'mode' => 'different',
                'captions' => [
                    caption(['name' => 'يوسف أحمد عبد الرحمن']),
                    // The page pre-fills photo 1's mobile; photo 3's was changed (D1-28).
                    caption(['name' => 'مريم أحمد عبد الرحمن', 'extra_1' => 'الصف الأول الإعدادي']),
                    caption(['name' => 'عمر أحمد عبد الرحمن', 'extra_1' => 'KG2', 'mobile' => '01112345678']),
                ],
            ])
            ->assertSessionHasNoErrors();

        $entries = Entry::query()->orderBy('id')->get();
        expect($entries->pluck('name')->all())->toBe(['يوسف أحمد عبد الرحمن', 'مريم أحمد عبد الرحمن', 'عمر أحمد عبد الرحمن'])
            ->and($entries->pluck('photos_expected')->all())->toBe([1, 1, 1])
            ->and($entries->pluck('mobile')->all())->toBe(['01012344821', '01012344821', '01112345678']);
    });

    it('saves several photos with no maximum', function () {
        actingAs(entryUser())->post(route('entries.store'), oneCaption(photos: 250))->assertSessionHasNoErrors();

        expect(Entry::query()->sole()->photos_expected)->toBe(250);
    });

    it('refuses a number of photos below one', function (mixed $photos) {
        actingAs(entryUser())
            ->post(route('entries.store'), ['photos' => $photos, 'mode' => 'same', 'captions' => [caption()]])
            ->assertSessionHasErrors('photos');

        expect(Entry::query()->count())->toBe(0);
    })->with([0, -1, 'two']);

    it('refuses a number of captions that does not match the choice', function (string $mode, int $photos, int $captions) {
        actingAs(entryUser())
            ->post(route('entries.store'), [
                'photos' => $photos,
                'mode' => $mode,
                'captions' => array_fill(0, $captions, caption()),
            ])
            ->assertSessionHasErrors('captions');

        expect(Entry::query()->count())->toBe(0);
    })->with([
        'same caption, two sets' => ['same', 3, 2],
        'different captions, too few' => ['different', 3, 2],
        'different captions, too many' => ['different', 2, 3],
    ]);

    it('saves all the entries of one save or none of them', function () {
        app()->instance(PhotoNumberRepositoryContract::class, new class implements PhotoNumberRepositoryContract
        {
            public function create(Entry $entry, string $prefix, string $number, int $assignedBy): PhotoNumber
            {
                throw new RuntimeException('The disk is full.');
            }

            public function correct(PhotoNumber $photoNumber, string $prefix, string $number): void {}

            public function setPrintStatus(array $ids, PrintStatus $status): void {}

            public function fullNumbersSavedBetween(CarbonImmutable $from, CarbonImmutable $to): array
            {
                return [];
            }
        });

        actingAs(entryUser())->post(route('entries.store'), [
            'photos' => 2,
            'mode' => 'different',
            'captions' => [
                caption(['photo_numbers' => []]),
                caption(['photo_numbers' => [['prefix' => 'IMG_', 'number' => '0482']]]),
            ],
        ])->assertServerError();

        expect(Entry::query()->count())->toBe(0)
            ->and(Activity::query()->count())->toBe(0);
        Event::assertNotDispatched(EntryCreated::class);
    });
});

describe('validation', function () {
    it('accepts a name of Arabic letters and spaces', function (string $name) {
        actingAs(entryUser())->post(route('entries.store'), oneCaption(['name' => $name]))->assertSessionHasNoErrors();

        expect(Entry::query()->sole()->name)->toBe($name);
    })->with([
        'يوسف أحمد عبد الرحمن',
        'آمنة إبراهيم مؤمن',
        'ڤيڤيان چيهان پاكينام گمال',
        'هالة',
    ]);

    it('refuses a name with anything else', function (string $name) {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['name' => $name]))
            ->assertSessionHasErrors(['captions.0.name' => __('entries.validation.name')]);

        expect(Entry::query()->count())->toBe(0);
    })->with([
        'English letters' => 'Youssef',
        'tashkeel' => 'يُوسُف',
        'tatweel' => 'يوســف',
        'a dot' => 'م. يوسف',
        'a dash' => 'يوسف-أحمد',
        'English digits' => 'يوسف 2',
        'Arabic digits' => 'يوسف ٣',
    ]);

    it('requires the name', function (string $name) {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['name' => $name]))
            ->assertSessionHasErrors(['captions.0.name' => __('entries.validation.name_required')]);
    })->with(['empty' => '', 'spaces only' => '   ']);

    it('accepts extra info with Arabic and English letters, digits and the allowed symbols, as typed', function (string $extra) {
        actingAs(entryUser())->post(route('entries.store'), oneCaption(['extra_1' => $extra, 'extra_2' => $extra]))->assertSessionHasNoErrors();

        $entry = Entry::query()->sole();
        expect($entry->extra_1)->toBe($extra)
            ->and($entry->extra_2)->toBe($extra);
    })->with([
        'KG2',
        'kg2',
        'KG.2 (أ)',
        '10:30',
        '2026/2027',
        '12\\5\\2010',
        '12-5-2010',
        'الصف الثالث، فصل_ب',
        'a, b',
    ]);

    it('refuses Arabic digits in extra info with their own message', function () {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['extra_1' => 'الصف ٣', 'extra_2' => 'دفعة ۲۰۲۶']))
            ->assertSessionHasErrors([
                'captions.0.extra_1' => __('entries.validation.english_digits'),
                'captions.0.extra_2' => __('entries.validation.english_digits'),
            ]);
    });

    it('refuses any other symbol in extra info', function (string $extra) {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['extra_1' => $extra]))
            ->assertSessionHasErrors(['captions.0.extra_1' => __('entries.validation.extra')]);
    })->with(['#', '@home', 'نعم!', 'تجربة؟', 'يُوسُف', 'يوســف', '"KG2"']);

    it('accepts an Egyptian mobile', function (string $mobile) {
        actingAs(entryUser())->post(route('entries.store'), oneCaption(['mobile' => $mobile]))->assertSessionHasNoErrors();
    })->with(['01012345678', '01112345678', '01212345678', '01512345678']);

    it('refuses any other mobile', function (string $mobile) {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['mobile' => $mobile]))
            ->assertSessionHasErrors(['captions.0.mobile' => __('entries.validation.mobile')]);
    })->with(['0101234', '010123456789', '01312345678', '02012345678', '+201012345678', '0101234567a']);

    it('refuses Arabic digits in the mobile, never converting them', function () {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['mobile' => '٠١٠١٢٣٤٥٦٧٨']))
            ->assertSessionHasErrors(['captions.0.mobile' => __('entries.validation.english_digits')]);

        expect(Entry::query()->count())->toBe(0);
    });

    it('shows the messages in the user\'s language', function () {
        $user = entryUser();
        $user->forceFill(['locale' => 'en'])->save();

        actingAs($user)
            ->post(route('entries.store'), oneCaption(['name' => 'Youssef']))
            ->assertSessionHasErrors(['captions.0.name' => 'Arabic letters and spaces only, no tashkeel or marks']);
    });
});

describe('photo numbers on the staff form', function () {
    it('saves the photo numbers with their prefix, number as typed, full number and who added them', function () {
        $staff = entryUser();

        actingAs($staff)
            ->post(route('entries.store'), oneCaption([
                'photo_numbers' => [
                    ['prefix' => 'IMG_', 'number' => '0045'],
                    ['prefix' => 'DSC_', 'number' => '45'],
                ],
            ], photos: 3))
            ->assertSessionHasNoErrors();

        $entry = Entry::query()->sole();
        $numbers = PhotoNumber::query()->orderBy('id')->get();

        expect($entry->photos_expected)->toBe(3)
            ->and($numbers->map->only(['entry_id', 'prefix', 'number', 'full_number', 'assigned_by', 'print_status'])->all())->toBe([
                ['entry_id' => $entry->id, 'prefix' => 'IMG_', 'number' => '0045', 'full_number' => 'IMG_0045', 'assigned_by' => $staff->id, 'print_status' => PrintStatus::NotPrinted],
                ['entry_id' => $entry->id, 'prefix' => 'DSC_', 'number' => '45', 'full_number' => 'DSC_45', 'assigned_by' => $staff->id, 'print_status' => PrintStatus::NotPrinted],
            ]);
    });

    it('saves one photo number under each photo with a different caption per photo', function () {
        actingAs(entryUser())
            ->post(route('entries.store'), [
                'photos' => 2,
                'mode' => 'different',
                'captions' => [
                    caption(['photo_numbers' => [['prefix' => 'IMG_', 'number' => '0482']]]),
                    caption(['name' => 'مريم أحمد']),
                ],
            ])
            ->assertSessionHasNoErrors();

        [$first, $second] = Entry::query()->orderBy('id')->get()->all();
        expect($first->photoNumbers()->pluck('full_number')->all())->toBe(['IMG_0482'])
            ->and($second->photoNumbers()->count())->toBe(0);
    });

    it('refuses more photo numbers than photos', function (string $mode, int $photos, int $numbers) {
        $captions = array_fill(0, $mode === 'same' ? 1 : $photos, caption());
        $captions[0]['photo_numbers'] = array_map(
            fn (int $i): array => ['prefix' => 'IMG_', 'number' => (string) $i],
            range(1, $numbers),
        );

        actingAs(entryUser())
            ->post(route('entries.store'), ['photos' => $photos, 'mode' => $mode, 'captions' => $captions])
            ->assertSessionHasErrors('captions.0.photo_numbers');

        expect(Entry::query()->count())->toBe(0);
    })->with([
        'same caption' => ['same', 2, 3],
        'different captions' => ['different', 2, 2],
    ]);

    it('refuses a number part that is not English digits', function (string $number) {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['photo_numbers' => [['prefix' => 'IMG_', 'number' => $number]]]))
            ->assertSessionHasErrors(['captions.0.photo_numbers.0.number' => __('entries.validation.english_digits')]);

        expect(Entry::query()->count())->toBe(0);
    })->with(['Arabic digits' => '٠٤٨٢', 'letters' => 'A45', 'a space' => '04 82', 'a dash' => '04-82']);

    it('refuses a prefix that is not in the settings or missing', function (string $prefix) {
        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['photo_numbers' => [['prefix' => $prefix, 'number' => '0482']]]))
            ->assertSessionHasErrors(['captions.0.photo_numbers.0.prefix' => __('entries.validation.prefix')]);
    })->with(['not in the settings' => 'IMG', 'removed' => '_MG_', 'none' => '']);

    it('refuses photo numbers from a user without "Add photo number"', function (Role|string $role) {
        $user = entryUser($role === 'reception' ? entryRole('Reception', [Permission::EnterCustomerData]) : $role);

        actingAs($user)
            ->post(route('entries.store'), oneCaption(['photo_numbers' => [['prefix' => 'IMG_', 'number' => '0482']]]))
            ->assertForbidden();

        expect(Entry::query()->count())->toBe(0);
    })->with(['the "عميل" tablet' => Role::Client, 'a later role' => 'reception']);

    it('lists the full photo numbers used today, a Cairo day', function () {
        // 00:30 on 24 Dec in Cairo is 22:30 on 23 Dec in UTC.
        travelTo(CarbonImmutable::parse('2026-12-23 22:30:00', 'UTC'));

        $entry = Entry::factory()->create();
        PhotoNumber::factory()->for($entry)->create(['prefix' => 'IMG_', 'number' => '0482', 'full_number' => 'IMG_0482', 'created_at' => CarbonImmutable::parse('2026-12-23 22:10:00', 'UTC')]);
        PhotoNumber::factory()->for($entry)->create(['prefix' => 'IMG_', 'number' => '0479', 'full_number' => 'IMG_0479', 'created_at' => CarbonImmutable::parse('2026-12-23 21:50:00', 'UTC')]);
        PhotoNumber::factory()->for($entry)->create(['prefix' => 'IMG_', 'number' => '0482', 'full_number' => 'IMG_0482', 'created_at' => CarbonImmutable::parse('2026-12-23 22:20:00', 'UTC')]);

        actingAs(entryUser())
            ->get(route('entries.create'))
            ->assertInertia(fn (Assert $page) => $page->where('photoNumbersToday', ['IMG_0482']));

        // 23:59 on 24 Dec in Cairo: still the same day.
        travelTo(CarbonImmutable::parse('2026-12-24 21:59:00', 'UTC'));

        actingAs(entryUser())
            ->get(route('entries.create'))
            ->assertInertia(fn (Assert $page) => $page->where('photoNumbersToday', ['IMG_0482']));

        // 00:01 on 25 Dec in Cairo: a new day.
        travelTo(CarbonImmutable::parse('2026-12-24 22:01:00', 'UTC'));

        actingAs(entryUser())
            ->get(route('entries.create'))
            ->assertInertia(fn (Assert $page) => $page->where('photoNumbersToday', []));
    });

    it('still saves a photo number already used today', function () {
        $entry = Entry::factory()->create();
        PhotoNumber::factory()->for($entry)->create(['prefix' => 'IMG_', 'number' => '0482', 'full_number' => 'IMG_0482']);

        actingAs(entryUser())
            ->post(route('entries.store'), oneCaption(['photo_numbers' => [['prefix' => 'IMG_', 'number' => '0482']]]))
            ->assertSessionHasNoErrors();

        expect(PhotoNumber::query()->where('full_number', 'IMG_0482')->count())->toBe(2);
    });
});

describe('history and live updates', function () {
    it('logs every entry created and every photo number added', function () {
        $staff = entryUser();

        actingAs($staff)->post(route('entries.store'), [
            'photos' => 2,
            'mode' => 'different',
            'captions' => [
                caption(['photo_numbers' => [['prefix' => 'IMG_', 'number' => '0482']]]),
                caption(['name' => 'مريم أحمد', 'mobile' => '', 'extra_1' => '']),
            ],
        ])->assertSessionHasNoErrors();

        [$first, $second] = Entry::query()->orderBy('id')->get()->all();
        $activities = Activity::query()->orderBy('id')->get();

        expect($activities->pluck('event')->all())->toBe(['entry.created', 'photo_number.added', 'entry.created'])
            ->and($activities->every(fn (Activity $activity): bool => $activity->causer?->is($staff) === true))->toBeTrue()
            ->and($activities[0]->subject?->is($first))->toBeTrue()
            ->and($activities[0]->attribute_changes?->get('attributes'))->toBe([
                'name' => 'يوسف أحمد عبد الرحمن',
                'mobile' => '01012344821',
                'extra_1' => 'الصف الثالث الثانوي',
                'photos_expected' => 1,
            ])
            ->and($activities[1]->subject?->is($first))->toBeTrue()
            ->and($activities[1]->attribute_changes?->get('attributes'))->toBe(['full_number' => 'IMG_0482'])
            ->and($activities[2]->subject?->is($second))->toBeTrue()
            ->and($activities[2]->attribute_changes?->get('attributes'))->toBe(['name' => 'مريم أحمد', 'photos_expected' => 1]);
    });

    it('sends one history event for all the photo numbers of an entry', function () {
        Event::fake([ActivityRecorded::class]);

        actingAs(entryUser())->post(route('entries.store'), oneCaption(['photo_numbers' => [
            ['prefix' => 'IMG_', 'number' => '0482'],
            ['prefix' => 'IMG_', 'number' => '0483'],
        ]], photos: 2))->assertSessionHasNoErrors();

        $ids = Activity::query()->where('event', 'photo_number.added')->orderBy('id')->pluck('id')->all();
        expect($ids)->toHaveCount(2);
        // One for the entry created, one for its numbers.
        Event::assertDispatchedTimes(ActivityRecorded::class, 2);
        Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->broadcastWith() === ['ids' => $ids]);
    });

    it('puts the actions in their history groups', function () {
        expect(ActivityGroup::forAction('entry.created'))->toBe(ActivityGroup::EntryCreated)
            ->and(ActivityGroup::forAction('photo_number.added'))->toBe(ActivityGroup::PhotoNumberAdded);
    });

    it('logs tablet entries as the "عميل" account', function () {
        $client = entryUser(Role::Client);

        actingAs($client)->post(route('entries.store'), oneCaption())->assertSessionHasNoErrors();

        expect(Activity::query()->sole()->causer?->is($client))->toBeTrue();
    });

    it('broadcasts the new entries on the entries channel', function () {
        actingAs(entryUser())->post(route('entries.store'), [
            'photos' => 2,
            'mode' => 'different',
            'captions' => [caption(), caption(['name' => 'مريم أحمد'])],
        ])->assertSessionHasNoErrors();

        $ids = Entry::query()->orderBy('id')->pluck('id')->all();

        Event::assertDispatchedTimes(EntryCreated::class, 1);
        Event::assertDispatched(
            EntryCreated::class,
            fn (EntryCreated $event) => $event->ids === $ids
                && $event->broadcastAs() === 'entry.created'
                && $event->broadcastOn()->name === 'private-entries'
                && $event->broadcastWith() === ['ids' => $ids],
        );
    });

    it('broadcasts nothing when the save is refused', function () {
        actingAs(entryUser())->post(route('entries.store'), oneCaption(['name' => 'Youssef']));

        Event::assertNotDispatched(EntryCreated::class);
    });
});
