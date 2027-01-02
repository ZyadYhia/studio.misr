<?php

use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Enums\Permission;
use App\Enums\PrintAction;
use App\Enums\PrintStatus;
use App\Enums\Role;
use App\Events\ActivityLog\ActivityRecorded;
use App\Events\EntryUpdated;
use App\Events\PhotoNumbersAdded;
use App\Events\PrintStatusChanged;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\PrintEvent;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;
use Symfony\Component\HttpFoundation\Response;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\put;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * Editing an entry and correcting its photo numbers (T-014; PRD 02 D2-4,
 * D2-10, D2-35 – D2-37, D2-42 – D2-44, D2-53, D2-59; PRD 03 D3-4 – D3-7,
 * D3-24, D3-36; TDR-011, TDR-018).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    Event::fake([EntryUpdated::class, ActivityRecorded::class, PhotoNumbersAdded::class, PrintStatusChanged::class]);
    PhotoNumberPrefix::factory()->create(['value' => 'IMG_', 'is_default' => true]);
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_', 'is_default' => false]);
    travelTo(CarbonImmutable::parse('2026-12-17 12:10', 'Africa/Cairo'));
});

function editor(Role|string $role = Role::Staff, string $name = 'سارة'): User
{
    return User::factory()->create(['name' => $name])->assignRole($role instanceof Role ? $role->value : $role);
}

/** A user with only these permissions. */
function editorWith(Permission ...$permissions): User
{
    RoleModel::findOrCreate('Special')->syncPermissions(array_map(fn (Permission $permission): string => $permission->value, $permissions));

    return editor('Special');
}

/** @param  array<string, mixed>  $attributes */
function savedEntry(array $attributes = []): Entry
{
    return Entry::factory()->create([
        'name' => 'يوسف أحمد',
        'mobile' => '01012344821',
        'extra_1' => 'الصف الثالث',
        'extra_2' => null,
        ...$attributes,
    ])->refresh();
}

function savedNumber(Entry $entry, User $by, string $number = '0482', bool $printed = false, string $prefix = 'IMG_'): PhotoNumber
{
    return PhotoNumber::factory()->create([
        'entry_id' => $entry->id,
        'prefix' => $prefix,
        'number' => $number,
        'full_number' => $prefix.$number,
        'assigned_by' => $by->id,
        'print_status' => $printed ? PrintStatus::Printed : PrintStatus::NotPrinted,
    ]);
}

/**
 * The entry's data as the screen sends it, with these changes.
 *
 * @param  array<string, mixed>  $changes
 * @return array<string, mixed>
 */
function fieldsOf(Entry $entry, array $changes = []): array
{
    return [
        'name' => $entry->name,
        'mobile' => $entry->mobile,
        'extra_1' => $entry->extra_1,
        'extra_2' => $entry->extra_2,
        'photos_expected' => $entry->photos_expected,
        ...$changes,
    ];
}

/** @return array{id: int, prefix: string, number: string} */
function correction(PhotoNumber $photoNumber, string $number, string $prefix = 'IMG_'): array
{
    return ['id' => $photoNumber->id, 'prefix' => $prefix, 'number' => $number];
}

/**
 * @param  array<string, mixed>  $parts
 * @return TestResponse<Response>
 */
function saveEdit(User $user, Entry $entry, array $parts): TestResponse
{
    return actingAs($user)
        ->from(route('entries.edit', $entry))
        ->put(route('entries.update', $entry), ['version' => $entry->fresh()?->version, ...$parts]);
}

/** @return array<string, mixed> */
function shownEntry(User $user, Entry $entry): array
{
    /** @var array<string, mixed> */
    return actingAs($user)->get(route('entries.edit', $entry))->assertOk()->inertiaProps('entry');
}

function nothingSaved(Entry $entry): void
{
    $now = $entry->fresh(['photoNumbers']);
    expect($now?->only(['name', 'mobile', 'extra_1', 'extra_2', 'photos_expected', 'version']))
        ->toBe($entry->only(['name', 'mobile', 'extra_1', 'extra_2', 'photos_expected', 'version']))
        ->and(Activity::query()->count())->toBe(0)
        ->and(PrintEvent::query()->count())->toBe(0);
    Event::assertNotDispatched(EntryUpdated::class);
}

/** @return array{mixed, mixed} The old and the new values of the only row with this action. */
function loggedChanges(string $action): array
{
    $changes = Activity::query()->where('description', $action)->sole()->attribute_changes;

    return [$changes?->get('old'), $changes?->get('attributes')];
}

describe('opening the screen', function () {
    it('shows staff the entry with the time left', function () {
        $client = editor(Role::Client, 'عميل');
        $staff = editor();
        $entry = savedEntry(['created_by' => $client->id, 'photos_expected' => 2]);
        $number = savedNumber($entry, $staff);
        travelTo(now()->addMinutes(4));

        actingAs($staff)->get(route('entries.edit', $entry))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('entries/edit/index')
                ->where('entry.name', 'يوسف أحمد')
                ->where('entry.mobile', '01012344821')
                ->where('entry.time', '12:10')
                ->where('entry.isToday', true)
                ->where('entry.enteredBy', 'عميل')
                ->where('entry.enteredOnTablet', true)
                ->where('entry.photoNumbers', [[
                    'id' => $number->id, 'prefix' => 'IMG_', 'number' => '0482', 'status' => 'not_printed', 'canCorrect' => true,
                ]])
                ->where('entry.print.version', 1)
                ->where('entry.canEditData', true)
                ->where('entry.canAddNumbers', true)
                ->where('entry.window', 'open')
                ->where('entry.closesAt', '12:20')
                ->where('entry.secondsLeft', 360)
                ->where('prefixes.0.value', 'IMG_')
                ->where('photoNumbersToday', ['IMG_0482'])
                ->where('canSeeMobile', true)
                ->where('canCorrectNumbers', true)
                ->where('canCorrectAnyNumber', false)
                ->where('canChangePrintStatus', false)
                ->where('canViewHistory', false));
    });

    it('names the staff account that saved it, without the tablet', function () {
        $entry = savedEntry(['created_by' => editor(name: 'سارة')->id]);

        expect(shownEntry(editor(), $entry))->toMatchArray(['enteredBy' => 'سارة', 'enteredOnTablet' => false]);
    });

    it('opens everything for the owner and the super admin at any time', function (Role $role) {
        $entry = savedEntry();
        savedNumber($entry, editor());
        travelTo(now()->addDays(3));

        actingAs(editor($role))->get(route('entries.edit', $entry))
            ->assertInertia(fn (Assert $page) => $page
                ->where('entry.window', 'any_time')
                ->where('entry.closesAt', null)
                ->where('entry.secondsLeft', null)
                ->where('entry.canEditData', true)
                ->where('entry.photoNumbers.0.canCorrect', true)
                ->where('canCorrectAnyNumber', true)
                ->where('canChangePrintStatus', true)
                ->where('canViewHistory', true));
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('locks everything for staff after the 10 minutes', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 2]);
        savedNumber($entry, $staff);
        travelTo(now()->addMinutes(10)->addSecond());

        $shown = shownEntry($staff, $entry);

        expect($shown)->toMatchArray(['window' => 'closed', 'closesAt' => null, 'canEditData' => false, 'canAddNumbers' => false])
            ->and(data_get($shown, 'photoNumbers.0.canCorrect'))->toBeFalse();
    });

    it('leaves only the own recent numbers open after that, until the first of them closes', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 4]);
        travelTo(now()->addMinutes(20));
        savedNumber($entry, $staff, '0001');
        savedNumber($entry, editor(), '0002');
        travelTo(now()->addMinutes(3));
        savedNumber($entry, $staff, '0003');

        $shown = shownEntry($staff, $entry);

        expect($shown)->toMatchArray(['window' => 'own_numbers', 'closesAt' => '12:40', 'secondsLeft' => 420, 'canEditData' => false, 'canAddNumbers' => false])
            ->and(data_get($shown, 'photoNumbers.*.canCorrect'))->toBe([true, false, true]);
    });

    it('tells a role that only corrects numbers so', function () {
        $user = editorWith(Permission::CorrectAnyPhotoNumber);
        $entry = savedEntry(['photos_expected' => 2]);
        savedNumber($entry, editor());

        $shown = shownEntry($user, $entry);

        expect($shown)->toMatchArray(['window' => 'numbers_only', 'canEditData' => false, 'canAddNumbers' => false])
            ->and(data_get($shown, 'photoNumbers.0.canCorrect'))->toBeTrue();
    });

    it('hides the mobile without "See customer mobile"', function () {
        $entry = savedEntry();

        actingAs(editorWith(Permission::EditAnyEntry))->get(route('entries.edit', $entry))
            ->assertInertia(fn (Assert $page) => $page
                ->where('canSeeMobile', false)
                ->where('entry.mobile', null)
                ->where('canCorrectNumbers', false)
                ->where('canChangePrintStatus', false)
                ->where('prefixes', [])
                ->where('photoNumbersToday', []));
    });

    it('sends today\'s photo numbers only with "Add photo number" (D2-50)', function () {
        $entry = savedEntry();
        savedNumber($entry, editor());

        actingAs(editorWith(Permission::CorrectAnyPhotoNumber))->get(route('entries.edit', $entry))
            ->assertInertia(fn (Assert $page) => $page
                ->has('prefixes', 2)
                ->where('photoNumbersToday', []));
    });

    it('is refused without any edit permission', function () {
        $user = editorWith(Permission::SearchAndCopy, Permission::AddPhotoNumber, Permission::MarkPrinted);
        $entry = savedEntry();

        actingAs($user)->get(route('entries.edit', $entry))->assertForbidden();
        saveEdit($user, $entry, [])->assertForbidden();
    });

    it('keeps "عميل" and guests out', function () {
        $entry = savedEntry();
        get(route('entries.edit', $entry))->assertRedirect(route('login'));
        put(route('entries.update', $entry))->assertRedirect(route('login'));

        $client = editor(Role::Client);
        actingAs($client)->get(route('entries.edit', $entry))->assertRedirect(route('entries.create'));
        saveEdit($client, $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة'])])->assertRedirect(route('entries.create'));
        nothingSaved($entry);
    });

    it('answers 404 for an entry that is not there', function () {
        actingAs(editor())->get('/entries/999/edit')->assertNotFound();
    });

    it('goes back to the list it was opened from, and nowhere else', function (?string $back, string $expected) {
        actingAs(editor())->get(route('entries.edit', ['entry' => savedEntry(), 'back' => $back]))
            ->assertInertia(fn (Assert $page) => $page->where('backUrl', $expected));
    })->with([
        'search with its filters' => ['/search?photo_number=45&page=2', '/search?photo_number=45&page=2'],
        'the waiting list' => ['/entries/waiting?sort=oldest', '/entries/waiting?sort=oldest'],
        'without one' => [null, '/search'],
        'another site' => ['https://example.com/search', '/search'],
        'another site without its scheme' => ['//example.com/search', '/search'],
        'another screen' => ['/accounts', '/search'],
    ]);

    it('goes back to a list the user may open when none is given', function () {
        $entry = savedEntry();

        actingAs(editorWith(Permission::EditAnyEntry, Permission::AddPhotoNumber))->get(route('entries.edit', $entry))
            ->assertInertia(fn (Assert $page) => $page->where('backUrl', '/entries/waiting'));
        actingAs(editorWith(Permission::EditAnyEntry))->get(route('entries.edit', $entry))
            ->assertInertia(fn (Assert $page) => $page->where('backUrl', '/'));
    });
});

describe('editing the data', function () {
    it('saves what staff changed until 9:59, whoever saved the entry', function () {
        $entry = savedEntry();
        travelTo(now()->addMinutes(9)->addSeconds(59));

        saveEdit(editor(), $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة محمد', 'extra_1' => '', 'extra_2' => '2026/2027', 'mobile' => '01112344821'])])
            ->assertRedirect(route('entries.edit', $entry))
            ->assertSessionHasNoErrors();

        expect($entry->fresh()?->only(['name', 'mobile', 'extra_1', 'extra_2', 'version']))->toBe([
            'name' => 'سارة محمد', 'mobile' => '01112344821', 'extra_1' => null, 'extra_2' => '2026/2027', 'version' => 2,
        ]);
    });

    it('refuses staff at 10:01 and saves nothing', function () {
        $entry = savedEntry();
        travelTo(now()->addMinutes(10)->addSecond());

        saveEdit(editor(), $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة'])])
            ->assertRedirect(route('entries.edit', $entry))
            ->assertSessionHasErrors(['time_over' => __('edit_entry.window.closed')]);

        nothingSaved($entry);
    });

    it('saves for the owner and the super admin at any time', function (Role $role) {
        $entry = savedEntry();
        travelTo(now()->addMonth());

        saveEdit(editor($role), $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة'])])->assertSessionHasNoErrors();

        expect($entry->fresh()?->name)->toBe('سارة');
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('logs only the changed fields, with old and new values, who and when', function () {
        $staff = editor();
        $entry = savedEntry();

        saveEdit($staff, $entry, ['fields' => fieldsOf($entry, ['extra_1' => 'مواليد 2008', 'photos_expected' => 2])]);

        $row = Activity::query()->sole();
        expect($row->description)->toBe('entry.edited')
            ->and($row->causer?->is($staff))->toBeTrue()
            ->and($row->subject?->is($entry))->toBeTrue()
            ->and($row->created_at?->equalTo(now()))->toBeTrue()
            ->and(loggedChanges('entry.edited'))->toBe([
                ['extra_1' => 'الصف الثالث', 'photos_expected' => 1],
                ['extra_1' => 'مواليد 2008', 'photos_expected' => 2],
            ]);
    });

    it('saves nothing when nothing changed, also after the time ran out', function () {
        $staff = editor();
        $entry = savedEntry();
        $number = savedNumber($entry, $staff);
        travelTo(now()->addHour());

        saveEdit($staff, $entry, ['fields' => fieldsOf($entry), 'corrected' => [correction($number, '0482')]])
            ->assertSessionHasNoErrors();

        nothingSaved($entry);
    });

    it('checks the same rules as the customer form', function (string $value, string $field, string $message) {
        $entry = savedEntry();

        saveEdit(editor(), $entry, ['fields' => fieldsOf($entry, [$field => $value])])
            ->assertSessionHasErrors(["fields.{$field}" => __($message)]);

        nothingSaved($entry);
    })->with([
        'no name' => ['', 'name', 'entries.validation.name_required'],
        'English name' => ['Youssef', 'name', 'entries.validation.name'],
        'short mobile' => ['0101234', 'mobile', 'entries.validation.mobile'],
        'Arabic digits' => ['مواليد ٢٠٠٨', 'extra_1', 'entries.validation.english_digits'],
        'a sign' => ['مواليد!', 'extra_2', 'entries.validation.extra'],
    ]);

    it('keeps the saved mobile of a user who cannot see it, whatever is sent', function () {
        $entry = savedEntry();
        $user = editorWith(Permission::EditAnyEntry);

        saveEdit($user, $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة', 'mobile' => '01112344821'])])->assertSessionHasNoErrors();
        expect($entry->fresh()?->only(['name', 'mobile']))->toBe(['name' => 'سارة', 'mobile' => '01012344821']);
    });

    it('keeps the mobile when it was not sent', function () {
        $entry = savedEntry();
        $fields = fieldsOf($entry, ['name' => 'سارة']);
        unset($fields['mobile']);

        saveEdit(editor(), $entry, ['fields' => $fields]);

        expect($entry->fresh()?->mobile)->toBe('01012344821');
    });

    it('refuses the data of a user who may only correct numbers', function () {
        $entry = savedEntry();

        saveEdit(editorWith(Permission::CorrectAnyPhotoNumber), $entry, ['fields' => fieldsOf($entry)])->assertForbidden();

        nothingSaved($entry);
    });
});

describe('the number of photos', function () {
    it('is never lower than the numbers already added', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 3]);
        savedNumber($entry, $staff, '0001');
        savedNumber($entry, $staff, '0002');

        saveEdit($staff, $entry, ['fields' => fieldsOf($entry, ['photos_expected' => 1])])
            ->assertSessionHasErrors(['fields.photos_expected' => __('edit_entry.count.too_low', ['number' => 2])]);
        nothingSaved($entry);

        saveEdit($staff, $entry, ['fields' => fieldsOf($entry, ['photos_expected' => 2])])->assertSessionHasNoErrors();
        expect($entry->fresh()?->photos_expected)->toBe(2);
    });

    it('is at least one', function () {
        $entry = savedEntry();

        saveEdit(editor(), $entry, ['fields' => fieldsOf($entry, ['photos_expected' => 0])])->assertSessionHasErrors('fields.photos_expected');
    });

    it('sends a complete entry back to the waiting list when raised', function () {
        $staff = editor();
        $entry = savedEntry();
        savedNumber($entry, $staff);

        actingAs($staff)->get(route('entries.waiting'))->assertInertia(fn (Assert $page) => $page->has('entries', 0));
        actingAs($staff)->get(route('entries.ready'))->assertInertia(fn (Assert $page) => $page->has('entries', 1));

        saveEdit($staff, $entry, ['fields' => fieldsOf($entry, ['photos_expected' => 2])]);

        actingAs($staff)->get(route('entries.waiting'))->assertInertia(fn (Assert $page) => $page->has('entries', 1)->where('entries.0.id', $entry->id));
        actingAs($staff)->get(route('entries.ready'))->assertInertia(fn (Assert $page) => $page->has('entries', 0));
    });
});

describe('correcting a photo number', function () {
    it('lets staff correct their own number until 9:59, on the same row', function () {
        $staff = editor();
        $entry = savedEntry();
        travelTo(now()->addHour());
        $number = savedNumber($entry, $staff, printed: true);
        $addedAt = $number->created_at;
        travelTo(now()->addMinutes(9)->addSeconds(59));

        saveEdit($staff, $entry, ['corrected' => [correction($number, '0045', 'DSC_')]])->assertSessionHasNoErrors();

        $now = PhotoNumber::query()->sole();
        expect($now->only(['id', 'prefix', 'number', 'full_number', 'assigned_by', 'print_status']))->toBe([
            'id' => $number->id, 'prefix' => 'DSC_', 'number' => '0045', 'full_number' => 'DSC_0045',
            'assigned_by' => $staff->id, 'print_status' => PrintStatus::Printed,
        ])
            ->and($addedAt !== null && $now->created_at?->equalTo($addedAt))->toBeTrue()
            ->and($entry->fresh()?->version)->toBe(2)
            ->and(loggedChanges('photo_number.corrected'))->toBe([
                ['full_number' => 'IMG_0482'],
                ['full_number' => 'DSC_0045'],
            ]);
    });

    it('refuses staff at 10:01', function () {
        $staff = editor();
        $entry = savedEntry();
        $number = savedNumber($entry, $staff);
        travelTo(now()->addMinutes(10)->addSecond());

        saveEdit($staff, $entry, ['corrected' => [correction($number, '0045')]])->assertSessionHasErrors('time_over');

        nothingSaved($entry);
        expect($number->fresh()?->full_number)->toBe('IMG_0482');
    });

    it('refuses staff a colleague\'s number, also a new one', function () {
        $entry = savedEntry();
        $number = savedNumber($entry, editor());

        saveEdit(editor(), $entry, ['corrected' => [correction($number, '0045')]])->assertSessionHasErrors('time_over');

        nothingSaved($entry);
        expect($number->fresh()?->full_number)->toBe('IMG_0482');
    });

    it('lets the owner and the super admin correct any number at any time', function (Role $role) {
        $entry = savedEntry();
        $number = savedNumber($entry, editor());
        travelTo(now()->addMonth());

        saveEdit(editor($role), $entry, ['corrected' => [correction($number, '0045')]])->assertSessionHasNoErrors();

        expect($number->fresh()?->full_number)->toBe('IMG_0045');
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('refuses an emptied number: a number is never removed', function () {
        $staff = editor();
        $entry = savedEntry();
        $number = savedNumber($entry, $staff);

        saveEdit($staff, $entry, ['corrected' => [correction($number, '')]])
            ->assertSessionHasErrors(['corrected.0.number' => __('edit_entry.numbers.emptied')]);

        nothingSaved($entry);
    });

    it('keeps a removed prefix for the number saved with it only', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 2]);
        $old = savedNumber($entry, $owner, '0001', prefix: 'OLD_');
        $other = savedNumber($entry, $owner, '0002');

        saveEdit($owner, $entry, ['corrected' => [correction($old, '0009', 'OLD_')]])->assertSessionHasNoErrors();
        saveEdit($owner, $entry, ['corrected' => [correction($other, '0002', 'OLD_')]])
            ->assertSessionHasErrors(['corrected.0.prefix' => __('entries.validation.prefix')]);

        expect($old->fresh()?->full_number)->toBe('OLD_0009')->and($other->fresh()?->full_number)->toBe('IMG_0002');
    });

    it('refuses Arabic digits and the number of another entry', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry();
        $number = savedNumber($entry, $owner);
        $foreign = savedNumber(savedEntry(), $owner, '0777');

        saveEdit($owner, $entry, ['corrected' => [correction($number, '٠٤٥')]])
            ->assertSessionHasErrors(['corrected.0.number' => __('entries.validation.english_digits')]);
        saveEdit($owner, $entry, ['corrected' => [correction($foreign, '0045')]])->assertUnprocessable();

        nothingSaved($entry);
        expect($foreign->fresh()?->full_number)->toBe('IMG_0777');
    });

    it('is refused without a correct permission', function () {
        $entry = savedEntry();
        $number = savedNumber($entry, editor());

        saveEdit(editorWith(Permission::EditAnyEntry), $entry, ['corrected' => [correction($number, '0045')]])->assertForbidden();
    });
});

describe('adding a missing number', function () {
    it('adds it and makes the entry ready', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 2]);
        savedNumber($entry, editor(), '0001');

        saveEdit($staff, $entry, ['added' => [['prefix' => 'DSC_', 'number' => '0002']]])->assertSessionHasNoErrors();

        $added = PhotoNumber::query()->where('full_number', 'DSC_0002')->sole();
        expect($added->assigned_by)->toBe($staff->id)
            ->and(loggedChanges('photo_number.added'))->toBe([[], ['full_number' => 'DSC_0002']]);
        actingAs($staff)->get(route('entries.ready'))->assertInertia(fn (Assert $page) => $page->has('entries', 1));
        Event::assertNotDispatched(PhotoNumbersAdded::class);
    });

    it('never adds more than the photos', function () {
        $staff = editor();
        $entry = savedEntry();
        savedNumber($entry, $staff);
        $added = ['added' => [['prefix' => 'IMG_', 'number' => '0002']]];

        saveEdit($staff, $entry, $added)->assertSessionHasErrors('fields.photos_expected');
        nothingSaved($entry);

        saveEdit($staff, $entry, [...$added, 'fields' => fieldsOf($entry, ['photos_expected' => 2])])->assertSessionHasNoErrors();
        expect($entry->fresh()?->photoNumbers()->count())->toBe(2);
    });

    it('is refused when only the own number is still open', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 2]);
        travelTo(now()->addHour());
        savedNumber($entry, $staff);

        saveEdit($staff, $entry, ['added' => [['prefix' => 'IMG_', 'number' => '0002']]])->assertSessionHasErrors('time_over');

        nothingSaved($entry);
    });

    it('is refused without "Add photo number", or with a prefix not in the settings', function () {
        $entry = savedEntry();

        saveEdit(editorWith(Permission::EditAnyEntry), $entry, ['added' => [['prefix' => 'IMG_', 'number' => '0002']]])->assertForbidden();
        saveEdit(editor(), $entry, ['added' => [['prefix' => 'OLD_', 'number' => '0002']]])
            ->assertSessionHasErrors(['added.0.prefix' => __('entries.validation.prefix')]);

        nothingSaved($entry);
    });
});

describe('the print status', function () {
    it('changes one photo of several, with a print event', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 2]);
        $first = savedNumber($entry, $owner, '0001', printed: true);
        $second = savedNumber($entry, $owner, '0002', printed: true);

        saveEdit($owner, $entry, ['printed' => [$first->id]])->assertSessionHasNoErrors();

        $event = PrintEvent::query()->sole();
        expect($first->fresh()?->print_status)->toBe(PrintStatus::Printed)
            ->and($second->fresh()?->print_status)->toBe(PrintStatus::NotPrinted)
            ->and($event->photo_number_id)->toBe($second->id)
            ->and($event->action)->toBe(PrintAction::Unprinted)
            ->and($entry->fresh()?->version)->toBe(2)
            ->and(Activity::query()->sole()->description)->toBe('entry.set_not_printed');
        Event::assertDispatchedTimes(EntryUpdated::class, 1);
        Event::assertNotDispatched(PrintStatusChanged::class);
    });

    it('marks no photo while a number is missing, but sets one back', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 3]);
        $printed = savedNumber($entry, $owner, '0001', printed: true);
        $other = savedNumber($entry, $owner, '0002');

        saveEdit($owner, $entry, ['printed' => [$printed->id, $other->id]])->assertSessionHasErrors(['printed' => __('print_status.missing')]);
        nothingSaved($entry);

        saveEdit($owner, $entry, ['printed' => []])->assertSessionHasNoErrors();
        expect($printed->fresh()?->print_status)->toBe(PrintStatus::NotPrinted);
    });

    it('marks a photo when the same save adds the missing number', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 2]);
        $photo = savedNumber($entry, $owner, '0001');

        saveEdit($owner, $entry, ['added' => [['prefix' => 'IMG_', 'number' => '0002']], 'printed' => [$photo->id]])->assertSessionHasNoErrors();

        expect($photo->fresh()?->print_status)->toBe(PrintStatus::Printed);
    });

    it('saves the last number and every photo printed together (T-062)', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 2]);
        $first = savedNumber($entry, $owner, '0001');

        saveEdit($owner, $entry, [
            'added' => [['prefix' => 'IMG_', 'number' => '0002', 'printed' => true]],
            'printed' => [$first->id],
        ])->assertSessionHasNoErrors();

        $second = PhotoNumber::query()->where('full_number', 'IMG_0002')->sole();
        expect($first->fresh()?->print_status)->toBe(PrintStatus::Printed)
            ->and($second->print_status)->toBe(PrintStatus::Printed)
            ->and(PrintEvent::query()->orderBy('photo_number_id')->pluck('photo_number_id')->all())->toBe([$first->id, $second->id])
            ->and($entry->fresh()?->version)->toBe(2)
            ->and(loggedChanges('entry.printed')[1])->toBe(['print_status' => 'printed', 'photo_numbers' => ['IMG_0001', 'IMG_0002']]);
        Event::assertDispatchedTimes(EntryUpdated::class, 1);
    });

    it('marks only the added photos that say so, and leaves the saved ones as they were', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 4]);
        $printed = savedNumber($entry, $owner, '0001', printed: true);
        $other = savedNumber($entry, $owner, '0002');

        saveEdit($owner, $entry, ['added' => [
            ['prefix' => 'IMG_', 'number' => '0003', 'printed' => false],
            ['prefix' => 'IMG_', 'number' => '0004', 'printed' => true],
        ]])->assertSessionHasNoErrors();

        expect($printed->fresh()?->print_status)->toBe(PrintStatus::Printed)
            ->and($other->fresh()?->print_status)->toBe(PrintStatus::NotPrinted)
            ->and(PhotoNumber::query()->where('full_number', 'IMG_0003')->sole()->print_status)->toBe(PrintStatus::NotPrinted)
            ->and(PrintEvent::query()->sole()->photo_number_id)->toBe(PhotoNumber::query()->where('full_number', 'IMG_0004')->sole()->id);
    });

    it('saves the only number of an entry printed', function () {
        $entry = savedEntry();

        saveEdit(editor(Role::StudioOwner), $entry, ['added' => [['prefix' => 'IMG_', 'number' => '0001', 'printed' => true]]])
            ->assertSessionHasNoErrors();

        expect(PhotoNumber::query()->sole()->print_status)->toBe(PrintStatus::Printed);
    });

    it('saves nothing when an added photo is marked while another number is missing', function () {
        $entry = savedEntry(['photos_expected' => 2]);

        saveEdit(editor(Role::StudioOwner), $entry, ['added' => [['prefix' => 'IMG_', 'number' => '0001', 'printed' => true]]])
            ->assertSessionHasErrors(['printed' => __('print_status.missing')]);

        nothingSaved($entry);
        expect(PhotoNumber::query()->count())->toBe(0);
    });

    it('refuses the status of an added number without the permission', function () {
        $entry = savedEntry();

        saveEdit(editor(), $entry, ['added' => [['prefix' => 'IMG_', 'number' => '0001', 'printed' => true]]])->assertForbidden();

        nothingSaved($entry);
        expect(PhotoNumber::query()->count())->toBe(0);
    });

    it('is refused without both permissions', function (Permission ...$permissions) {
        $entry = savedEntry();
        $photo = savedNumber($entry, editor());

        saveEdit(editorWith(...$permissions), $entry, ['printed' => [$photo->id]])->assertForbidden();

        nothingSaved($entry);
    })->with([
        'edit only' => [Permission::EditAnyEntry],
        'print only, with recent edits' => [Permission::MarkPrinted, Permission::EditRecentEntry],
    ]);

    it('refuses the photo of another entry', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry();

        saveEdit($owner, $entry, ['printed' => [savedNumber(savedEntry(), $owner)->id]])->assertUnprocessable();
    });
});

describe('one save', function () {
    it('saves every part with one version step, one event and one history event', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry(['photos_expected' => 1]);
        $number = savedNumber($entry, $owner);

        saveEdit($owner, $entry, [
            'fields' => fieldsOf($entry, ['name' => 'سارة', 'photos_expected' => 2]),
            'corrected' => [correction($number, '0045')],
            'added' => [['prefix' => 'IMG_', 'number' => '0046']],
            'printed' => [$number->id],
        ])->assertSessionHasNoErrors();

        expect($entry->fresh()?->version)->toBe(2)
            ->and(Activity::query()->orderBy('id')->pluck('description')->all())
            ->toBe(['entry.edited', 'photo_number.corrected', 'photo_number.added', 'entry.printed']);
        Event::assertDispatchedTimes(EntryUpdated::class, 1);
        Event::assertDispatched(EntryUpdated::class, fn (EntryUpdated $event): bool => $event->ids === [$entry->id]
            && $event->broadcastAs() === 'entry.updated'
            && $event->broadcastOn()->name === 'private-entries');
        Event::assertDispatchedTimes(ActivityRecorded::class, 1);
    });

    it('saves nothing when one part is refused', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 2]);
        $colleagues = savedNumber($entry, editor());

        saveEdit($staff, $entry, [
            'fields' => fieldsOf($entry, ['name' => 'سارة']),
            'corrected' => [correction($colleagues, '0045')],
            'added' => [['prefix' => 'IMG_', 'number' => '0046']],
        ])->assertSessionHasErrors('time_over');

        nothingSaved($entry);
        expect(PhotoNumber::query()->pluck('full_number')->all())->toBe(['IMG_0482']);
    });

    it('saves nothing when the save fails half way', function () {
        $owner = editor(Role::StudioOwner);
        $entry = savedEntry();
        $number = savedNumber($entry, $owner);
        app()->instance(PrintEventRepositoryContract::class, Mockery::mock(PrintEventRepositoryContract::class)
            ->shouldReceive('createForPhotos')->andThrow(new RuntimeException('The disk is full.'))->getMock());

        saveEdit($owner, $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة']), 'printed' => [$number->id]])->assertServerError();

        nothingSaved($entry);
        expect($number->fresh()?->print_status)->toBe(PrintStatus::NotPrinted);
    });

    it('refuses a save that started from an older version (D2-37)', function () {
        $entry = savedEntry();
        saveEdit(editor(), $entry, ['fields' => fieldsOf($entry, ['name' => 'سارة'])]);

        saveEdit(editor(), $entry, ['version' => 1, 'fields' => fieldsOf($entry, ['name' => 'منى'])])
            ->assertRedirect(route('entries.edit', $entry))
            ->assertSessionHasErrors(['changed' => __('edit_entry.changed.title')]);

        expect($entry->fresh()?->only(['name', 'version']))->toBe(['name' => 'سارة', 'version' => 2]);
        Event::assertDispatchedTimes(EntryUpdated::class, 1);
    });

    it('has no route that deletes an entry or removes a photo number (D12, D2-43)', function () {
        $deleting = collect(Route::getRoutes()->getRoutes())
            ->filter(fn (RoutingRoute $route): bool => in_array('DELETE', $route->methods(), true) && str_starts_with($route->uri(), 'entries'));

        expect($deleting)->toBeEmpty();
    });
});

describe('«تعديل» on the lists', function () {
    /** @return list<mixed> The access on the search and on the waiting list. */
    function editOnLists(User $user): array
    {
        return [
            actingAs($user)->get(route('search.index', ['older' => 1]))->inertiaProps('results.entries.0.edit'),
            actingAs($user)->get(route('entries.waiting'))->inertiaProps('entries.0.edit'),
        ];
    }

    it('says how long staff may edit the data', function () {
        savedEntry();
        travelTo(now()->addMinutes(4));

        expect(editOnLists(editor()))->each->toBe(['anyTime' => false, 'dataSecondsLeft' => 360, 'numberSecondsLeft' => null]);
    });

    it('says how long staff may correct their own numbers, until the last one closes', function () {
        $staff = editor();
        $entry = savedEntry(['photos_expected' => 4]);
        travelTo(now()->addMinutes(20));
        savedNumber($entry, $staff, '0001');
        travelTo(now()->addMinutes(3));
        savedNumber($entry, $staff, '0002');
        travelTo(now()->addMinute());

        expect(editOnLists($staff))->each->toBe(['anyTime' => false, 'dataSecondsLeft' => null, 'numberSecondsLeft' => 540])
            ->and(editOnLists(editor()))->each->toBe(['anyTime' => false, 'dataSecondsLeft' => null, 'numberSecondsLeft' => null]);
    });

    it('has no time limit for the owner', function () {
        savedEntry();
        travelTo(now()->addDay());

        expect(editOnLists(editor(Role::StudioOwner)))->each->toMatchArray(['anyTime' => true]);
    });

    it('gives nothing to change to a role that corrects any number of an entry with none', function () {
        $user = editorWith(Permission::CorrectAnyPhotoNumber, Permission::SearchAndCopy);
        $entry = savedEntry();
        $access = fn (): mixed => actingAs($user)->get(route('search.index', ['older' => 1]))->inertiaProps('results.entries.0.edit.anyTime');

        expect($access())->toBeFalse();
        savedNumber($entry, editor());
        expect($access())->toBeTrue();
    });

    it('is nothing for a user who never edits', function () {
        savedEntry();

        expect(editOnLists(editorWith(Permission::SearchAndCopy, Permission::AddPhotoNumber)))->each->toBeNull();
    });
});
