<?php

use App\Enums\Permission;
use App\Enums\PrintStatus;
use App\Enums\Role;
use App\Events\PrintStatusChanged;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Event;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\put;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * The "ready for printing" list (T-012; PRD 02 D2-15, D2-18, D2-41, D2-45,
 * D2-52, D2-53, D2-56).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    Event::fake([PrintStatusChanged::class]);
    travelTo(CarbonImmutable::parse('2026-12-17 12:30', 'Africa/Cairo'));
});

function readyUser(Role|string $role = Role::Staff): User
{
    return User::factory()->create()->assignRole($role instanceof Role ? $role->value : $role);
}

/**
 * An entry saved at a Cairo time, with a photo number for each Cairo time
 * given; the times in $printed are of printed photos.
 *
 * @param  list<string>  $numbersAt
 * @param  list<string>  $printed
 */
function readyEntry(string $name, string $enteredAt, array $numbersAt, array $printed = [], ?int $expected = null): Entry
{
    $utc = fn (string $cairo): CarbonImmutable => CarbonImmutable::parse($cairo, 'Africa/Cairo')->utc();
    $entry = Entry::factory()->create([
        'name' => $name,
        'photos_expected' => $expected ?? count($numbersAt),
        'created_at' => $utc($enteredAt),
    ]);

    foreach ($numbersAt as $index => $at) {
        PhotoNumber::factory()->create([
            'entry_id' => $entry->id,
            'full_number' => 'IMG_000'.($index + 1),
            'print_status' => in_array($at, $printed, true) ? PrintStatus::Printed : PrintStatus::NotPrinted,
            'created_at' => $utc($at),
        ]);
    }

    return $entry->refresh();
}

/**
 * The names on the list, in order.
 *
 * @param  array<string, mixed>  $query
 * @return list<string>
 */
function readyNames(array $query = []): array
{
    $props = actingAs(readyUser())
        ->get(route('entries.ready', $query))
        ->assertOk()
        ->inertiaProps();
    $names = data_get($props, 'entries.*.name');

    return array_values(array_filter(is_array($names) ? $names : [], is_string(...)));
}

describe('access', function () {
    it('opens on today, oldest first, for staff, the owner and the super admin', function (Role $role) {
        actingAs(readyUser($role))
            ->get(route('entries.ready'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('entries/ready/index')
                ->where('entries', [])
                ->where('filters', [
                    'day' => '2026-12-17',
                    'today' => '2026-12-17',
                    'yesterday' => '2026-12-16',
                    'sort' => 'oldest',
                ]));
    })->with([Role::Staff, Role::StudioOwner, Role::SuperAdmin]);

    it('is refused without "Mark printed / set back to not printed"', function () {
        RoleModel::findOrCreate('Reception')->syncPermissions([Permission::EnterCustomerData->value, Permission::AddPhotoNumber->value]);

        actingAs(readyUser('Reception'))->get(route('entries.ready'))->assertForbidden();
    });

    it('keeps "عميل" on the customer form', function () {
        actingAs(readyUser(Role::Client))->get(route('entries.ready'))->assertRedirect(route('entries.create'));
    });

    it('sends a guest to the login page', function () {
        get(route('entries.ready'))->assertRedirect(route('login'));
    });
});

describe('the list', function () {
    it('holds entries with all their numbers that are not fully printed', function () {
        readyEntry('جاهز', '2026-12-17 09:00', ['2026-12-17 09:10']);
        readyEntry('ناقص رقم', '2026-12-17 09:01', ['2026-12-17 09:10'], expected: 2);
        readyEntry('من غير أرقام', '2026-12-17 09:02', [], expected: 1);
        readyEntry('مطبوع', '2026-12-17 09:03', ['2026-12-17 09:10'], printed: ['2026-12-17 09:10']);
        readyEntry('مطبوع جزء', '2026-12-17 09:04', ['2026-12-17 09:10', '2026-12-17 09:11'], printed: ['2026-12-17 09:10']);

        expect(readyNames())->toBe(['جاهز', 'مطبوع جزء']);
    });

    it('puts an entry on the Cairo day its last number was added', function () {
        readyEntry('اتسجل امبارح وكمل النهاردة', '2026-12-16 18:00', ['2026-12-16 18:10', '2026-12-17 09:00']);
        readyEntry('أول دقيقة النهاردة', '2026-12-16 23:00', ['2026-12-17 00:00']);
        readyEntry('آخر دقيقة امبارح', '2026-12-16 23:10', ['2026-12-16 23:59']);
        readyEntry('أول دقيقة امبارح', '2026-12-15 20:00', ['2026-12-16 00:00']);
        readyEntry('أول امبارح', '2026-12-15 21:00', ['2026-12-15 23:59']);

        expect(readyNames())->toBe(['اتسجل امبارح وكمل النهاردة', 'أول دقيقة النهاردة'])
            ->and(readyNames(['day' => '2026-12-16']))->toBe(['أول دقيقة امبارح', 'آخر دقيقة امبارح'])
            ->and(readyNames(['day' => '2026-12-15']))->toBe(['أول امبارح'])
            ->and(readyNames(['day' => '2026-12-14']))->toBe([]);
    });

    it('sorts by the time entered, also on another day', function () {
        foreach (['2026-12-17', '2026-12-16'] as $day) {
            readyEntry('تاني', "$day 10:00", ["$day 10:05"]);
            // Entered first, ready last.
            readyEntry('أول', "$day 09:00", ["$day 11:30"]);
            readyEntry('تالت', "$day 11:00", ["$day 11:05"]);
        }

        expect(readyNames())->toBe(['أول', 'تاني', 'تالت'])
            ->and(readyNames(['sort' => 'newest']))->toBe(['تالت', 'تاني', 'أول'])
            ->and(readyNames(['sort' => 'newest', 'day' => '2026-12-16']))->toBe(['تالت', 'تاني', 'أول'])
            ->and(readyNames(['sort' => 'sideways']))->toBe(['أول', 'تاني', 'تالت']);
    });

    it('keeps entries saved at the same moment in the order they were saved', function () {
        readyEntry('أول', '2026-12-17 09:00', ['2026-12-17 09:10']);
        readyEntry('تاني', '2026-12-17 09:00', ['2026-12-17 09:05']);

        expect(readyNames())->toBe(['أول', 'تاني'])
            ->and(readyNames(['sort' => 'newest']))->toBe(['تاني', 'أول']);
    });

    it('shows what a row needs: info, the time and day entered, and each photo', function () {
        $times = ['2026-12-16 19:45', '2026-12-17 09:00'];
        $entry = readyEntry('مريم خالد', '2026-12-16 19:40', $times, printed: [$times[0]]);
        $entry->update(['extra_1' => 'مواليد 2008', 'extra_2' => 'KG2']);
        $photos = PhotoNumber::query()->orderBy('id')->pluck('id');

        actingAs(readyUser())
            ->get(route('entries.ready'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('entries', [[
                    'id' => $entry->id,
                    'name' => 'مريم خالد',
                    'info' => 'مواليد 2008',
                    'enteredAt' => CarbonImmutable::parse('2026-12-16 19:40', 'Africa/Cairo')->getTimestamp(),
                    'date' => '2026-12-16',
                    'time' => '19:40',
                    'isToday' => false,
                    'isYesterday' => true,
                    'isThisYear' => true,
                    'print' => [
                        'entryId' => $entry->id,
                        'version' => $entry->version,
                        'status' => 'not_printed',
                        'photosPrinted' => 1,
                        'photosExpected' => 2,
                        'photos' => [
                            ['id' => $photos[0], 'fullNumber' => 'IMG_0001', 'status' => 'printed'],
                            ['id' => $photos[1], 'fullNumber' => 'IMG_0002', 'status' => 'not_printed'],
                        ],
                    ],
                ]]));
    });

    it('shows extra info 2 when extra info 1 is empty', function () {
        readyEntry('زياد شريف', '2026-12-17 09:00', ['2026-12-17 09:10'])->update(['extra_2' => 'دفعة 2026']);
        readyEntry('محمد علي', '2026-12-17 09:01', ['2026-12-17 09:10']);

        actingAs(readyUser())
            ->get(route('entries.ready'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('entries.0.info', 'دفعة 2026')
                ->where('entries.1.info', null));
    });

    it('opens today for a wrong or future day, and keeps the sort', function (mixed $day) {
        readyEntry('يوسف', '2026-12-17 09:00', ['2026-12-17 09:10']);

        actingAs(readyUser())
            ->get(route('entries.ready', ['day' => $day, 'sort' => 'newest']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('entries', 1)
                ->where('filters.day', '2026-12-17')
                ->where('filters.sort', 'newest'));
    })->with([
        'tomorrow' => '2026-12-18',
        'not a date' => 'yesterday',
        'no such day' => '2026-02-30',
        'another format' => '16/12/2026',
        'a list' => [['2026-12-16']],
        'empty' => '',
    ]);

    it('has an entry set back on its own day again', function () {
        $entry = readyEntry('سلمى', '2026-12-15 10:00', ['2026-12-16 10:00'], printed: ['2026-12-16 10:00']);
        expect(readyNames(['day' => '2026-12-16']))->toBe([]);

        actingAs(readyUser());
        put(route('entries.print-status.update', $entry), ['version' => $entry->version, 'printed' => []])
            ->assertSessionHasNoErrors();

        expect(readyNames(['day' => '2026-12-16']))->toBe(['سلمى'])
            ->and(readyNames())->toBe([]);
    });
});
