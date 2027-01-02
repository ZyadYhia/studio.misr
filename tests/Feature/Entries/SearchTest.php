<?php

use App\Enums\Permission;
use App\Enums\PrintStatus;
use App\Enums\Role;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PrintEvent;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * Search and copy (T-013; PRD 02 D2-5 – D2-8, D2-11, D2-17, D2-20, D2-21,
 * D2-25, D2-27 – D2-32, D2-42, D2-45 – D2-47, D2-53, D2-57; PRD 03 D3-36,
 * D3-54; TDR-006). Copying happens in the browser only.
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    travelTo(CarbonImmutable::parse('2026-12-17 12:30', 'Africa/Cairo'));
});

function searchUser(Role|string $role = Role::Staff): User
{
    return User::factory()->create()->assignRole($role instanceof Role ? $role->value : $role);
}

/**
 * An entry saved at a Cairo time, with the given full numbers.
 *
 * @param  list<string>  $numbers
 * @param  array<string, mixed>  $attributes
 */
function searchEntry(string $name, string $at, array $numbers = [], int $printed = 0, array $attributes = []): Entry
{
    $entry = Entry::factory()->create([
        'name' => $name,
        'photos_expected' => max(count($numbers), 1),
        'created_at' => CarbonImmutable::parse($at, 'Africa/Cairo')->utc(),
        ...$attributes,
    ]);

    foreach ($numbers as $index => $full) {
        $number = (string) preg_replace('/^\D+/', '', $full);
        PhotoNumber::factory()->create([
            'entry_id' => $entry->id,
            'prefix' => substr($full, 0, -strlen($number)),
            'number' => $number,
            'full_number' => $full,
            'print_status' => $index < $printed ? PrintStatus::Printed : PrintStatus::NotPrinted,
        ]);
    }

    return $entry;
}

/**
 * The names found, in order.
 *
 * @param  array<mixed>  $query  As route() takes it.
 * @return list<string>
 */
function found(array $query = [], ?User $user = null): array
{
    $props = actingAs($user ?? searchUser())->get(route('search.index', $query))->assertOk()->inertiaProps();
    $names = data_get($props, 'results.entries.*.name');

    return array_values(array_filter(is_array($names) ? $names : [], is_string(...)));
}

describe('opening the search', function () {
    it('opens for staff, the owner and the super admin', function (Role $role, bool $history) {
        actingAs(searchUser($role))
            ->get(route('search.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->where('results', ['entries' => [], 'total' => 0])
                ->where('filters', [
                    'photoNumber' => null,
                    'name' => null,
                    'mobile' => null,
                    'status' => null,
                    'period' => null,
                    'from' => null,
                    'to' => null,
                    'older' => false,
                    'sort' => 'newest',
                    'page' => 1,
                    'today' => '2026-12-17',
                    'error' => null,
                ])
                ->where('canSeeMobile', true)
                ->where('canMarkPrinted', true)
                ->where('canViewHistory', $history));
    })->with([[Role::Staff, false], [Role::StudioOwner, true], [Role::SuperAdmin, true]]);

    it('is refused without "Search and copy"', function () {
        RoleModel::findOrCreate('Printer')->syncPermissions([Permission::MarkPrinted->value]);

        actingAs(searchUser('Printer'))->get(route('search.index'))->assertForbidden();
    });

    it('keeps "عميل" on the customer form', function () {
        actingAs(searchUser(Role::Client))->get(route('search.index'))->assertRedirect(route('entries.create'));
    });

    it('sends a guest to the login page', function () {
        get(route('search.index'))->assertRedirect(route('login'));
    });

    it('gives a role only what its permissions allow', function () {
        RoleModel::findOrCreate('Designer')->syncPermissions([Permission::SearchAndCopy->value]);
        searchEntry('سلمى', '2026-12-17 10:00', ['IMG_1'], attributes: ['mobile' => '01012344821']);
        searchEntry('يوسف', '2026-12-17 11:00', ['IMG_2'], attributes: ['mobile' => '01155667710']);
        searchEntry('كريم', '2026-12-16 11:00', ['IMG_3'], attributes: ['mobile' => '01012344821']);

        actingAs(searchUser('Designer'))
            ->get(route('search.index', ['mobile' => '4821']))
            ->assertInertia(fn (Assert $page) => $page
                // The mobile is neither searched nor sent (D2-57 j), and
                // doesn't widen the search to all days.
                ->where('results.total', 2)
                ->where('results.entries.0.mobile', null)
                ->where('filters.mobile', null)
                ->where('filters.error', null)
                ->where('canSeeMobile', false)
                ->where('canMarkPrinted', false)
                ->where('canViewHistory', false))
            ->assertDontSee('01012344821')
            ->assertDontSee('01155667710');
    });
});

describe('a result', function () {
    it('has the texts, mobile, Cairo time and each photo, and not who entered it', function () {
        $entry = searchEntry('يوسف أحمد', '2026-12-17 00:05', ['IMG_0482', 'IMG_0483', 'IMG_0484'], printed: 1, attributes: [
            'extra_1' => 'الصف الثالث', 'extra_2' => '2026/2027', 'mobile' => '01012344821',
        ]);

        $result = data_get(actingAs(searchUser())->get(route('search.index'))->inertiaProps(), 'results.entries.0');

        expect($result)->toMatchArray([
            'id' => $entry->id,
            'name' => 'يوسف أحمد',
            'extra1' => 'الصف الثالث',
            'extra2' => '2026/2027',
            'mobile' => '01012344821',
            'date' => '2026-12-17',
            'time' => '00:05',
            'isToday' => true,
            'isYesterday' => false,
            'isThisYear' => true,
        ])
            ->and(data_get($result, 'print.status'))->toBe('not_printed')
            ->and(data_get($result, 'print.photosPrinted'))->toBe(1)
            ->and(data_get($result, 'print.photos.*.fullNumber'))->toBe(['IMG_0482', 'IMG_0483', 'IMG_0484'])
            ->and(array_keys((array) $result))->toBe([
                'id', 'name', 'extra1', 'extra2', 'mobile', 'date', 'time', 'isToday', 'isYesterday', 'isThisYear', 'print', 'edit',
            ]);
    });

    it('changes nothing: no write and no activity', function () {
        $entry = searchEntry('يوسف', '2026-12-17 10:00', ['IMG_0482']);
        $before = $entry->refresh()->getAttributes();
        $activities = Activity::query()->count();

        found(['photo_number' => '0482']);

        expect($entry->refresh()->getAttributes())->toBe($before)
            ->and(PrintEvent::query()->count())->toBe(0)
            ->and(Activity::query()->count())->toBe($activities);
    });
});

describe('the photo number', function () {
    beforeEach(function () {
        searchEntry('أول', '2026-12-17 10:00', ['IMG_0045']);
        searchEntry('ثاني', '2026-12-17 09:00', ['IMG_0145']);
        searchEntry('ثالث', '2026-12-17 08:00', ['DSC_1450', 'DSC_1451']);
        searchEntry('رابع', '2026-12-17 07:00', ['IMG_0046']);
        searchEntry('خامس', '2026-12-17 06:00', ['A.0777']);
        searchEntry('سادس', '2026-12-17 05:00');
        searchEntry('سابع', '2026-12-17 04:00', ['A.B0888']);
    });

    it('finds what contains it', function (string $typed, array $names) {
        expect(found(['photo_number' => $typed]))->toBe($names);
    })->with([
        'part of the number, any prefix' => ['45', ['أول', 'ثاني', 'ثالث']],
        'zeros count' => ['0045', ['أول']],
        'spaces around it' => [' 0046 ', ['رابع']],
        'with its prefix' => ['IMG_0045', ['أول']],
        'part of the prefix' => ['DSC', ['ثالث']],
        'small letters' => ['img_0045', ['أول']],
        'a file name' => ['IMG_0045.JPG', ['أول']],
        'a small file name' => ['dsc_1451.jpeg', ['ثالث']],
        'a raw file whose extension starts with a digit' => ['IMG_0045.3FR', ['أول']],
        'digits with an extension' => ['0045.jpg', ['أول']],
        'a raw file whose extension ends with a digit' => ['IMG_0045.CR2', ['أول']],
        'a prefix that ends with a dot' => ['A.0777', ['خامس']],
        'a prefix with a letter after a dot' => ['A.B0888', ['سابع']],
        'nothing' => ['9999', []],
        'the wildcard _' => ['G_0', ['أول', 'ثاني', 'رابع']],
        'the wildcard _ alone is a letter' => ['I_G', []],
        'the wildcard %' => ['%', []],
        'a backslash' => ['\\', []],
    ]);
});

describe('the other filters', function () {
    it('finds a name whatever its hamzas and vowel marks', function (string $saved, string $typed) {
        searchEntry($saved, '2026-12-17 10:00');
        searchEntry('كريم', '2026-12-17 09:00');

        expect(found(['name' => $typed]))->toBe([$saved]);
    })->with([
        ['أحمد', 'احمد'],
        ['احمد', 'أحمد'],
        ['إسلام', 'اسلام'],
        ['آية', 'ايه'],
        ['فاطمه', 'فاطمة'],
        ['مصطفى', 'مصطفي'],
        ['علي', 'على'],
        ['مُحَمَّد', 'محمد'],
        ['محمد', 'مُحمّد'],
        ['Ali', 'ali'],
    ]);

    it('takes what is typed as text, not as a pattern', function () {
        searchEntry('يوسف', '2026-12-17 10:00');

        expect(found(['name' => '%']))->toBe([])
            ->and(found(['name' => "_'"]))->toBe([])
            ->and(found(['mobile' => '%']))->toBe([]);
    });

    it('finds by name or mobile with and without a photo number, and all filters together', function () {
        searchEntry('محمد علي', '2026-12-17 10:00', ['IMG_0045'], printed: 1, attributes: ['mobile' => '01012340917']);
        searchEntry('محمد علي', '2026-12-17 09:00', attributes: ['mobile' => '01112340917']);
        searchEntry('سلمى محمد', '2026-12-17 08:00', ['IMG_0046'], attributes: ['mobile' => null]);

        expect(found(['name' => 'محمد']))->toHaveCount(3)
            ->and(found(['name' => 'محمد', 'mobile' => '0917']))->toHaveCount(2)
            ->and(found(['name' => 'علي', 'mobile' => '0917', 'status' => 'printed']))->toHaveCount(1)
            ->and(found(['name' => 'علي', 'mobile' => '0917', 'status' => 'printed', 'photo_number' => '46']))->toBe([])
            ->and(found(['name' => 'علي', 'period' => 'yesterday']))->toBe([]);
    });

    it('puts every entry under exactly one status', function () {
        searchEntry('كامل', '2026-12-17 10:00', ['IMG_1']);
        searchEntry('جزء', '2026-12-17 09:00', ['IMG_2', 'IMG_3', 'IMG_4'], printed: 1);
        searchEntry('مطبوع', '2026-12-17 08:00', ['IMG_5', 'IMG_6'], printed: 2);
        searchEntry('بدون', '2026-12-17 07:00');
        searchEntry('ناقص', '2026-12-17 06:00', ['IMG_7'], attributes: ['photos_expected' => 3]);
        searchEntry('ناقص ومطبوع', '2026-12-17 05:00', ['IMG_8', 'IMG_9'], printed: 2, attributes: ['photos_expected' => 3]);

        expect(found(['status' => 'not_printed']))->toBe(['كامل', 'جزء'])
            ->and(found(['status' => 'printed']))->toBe(['مطبوع'])
            ->and(found(['status' => 'waiting']))->toBe(['بدون', 'ناقص', 'ناقص ومطبوع'])
            ->and(found())->toHaveCount(6);
    });
});

describe('the days', function () {
    beforeEach(function () {
        searchEntry('بعد نص الليل', '2026-12-17 00:00', ['IMG_1']);
        searchEntry('امبارح بالليل', '2026-12-16 23:59', ['IMG_2']);
        searchEntry('أول امبارح', '2026-12-15 13:40', ['IMG_3']);
        searchEntry('من 7 أيام', '2026-12-10 00:00', ['IMG_4']);
        searchEntry('من 8 أيام', '2026-12-09 23:59', ['IMG_5']);
        searchEntry('السنة اللي فاتت', '2025-12-31 10:00', ['IMG_6']);
    });

    it('starts with today only, newest first, then shows all', function () {
        expect(found())->toBe(['بعد نص الليل'])
            ->and(found(['older' => 1]))->toBe([
                'بعد نص الليل', 'امبارح بالليل', 'أول امبارح', 'من 7 أيام', 'من 8 أيام', 'السنة اللي فاتت',
            ])
            ->and(found(['older' => 1, 'sort' => 'oldest'])[0])->toBe('السنة اللي فاتت')
            // The older results stay while something else is searched for.
            ->and(found(['older' => 1, 'photo_number' => '6']))->toBe(['السنة اللي فاتت']);
    });

    it('keeps a chosen date to its Cairo days', function (array $query, array $names) {
        expect(found($query))->toBe($names)
            // «عرض الأقدم» doesn't widen a chosen date (D2-47).
            ->and(found([...$query, 'older' => 1]))->toBe($names);
    })->with([
        'today' => [['period' => 'today'], ['بعد نص الليل']],
        'yesterday' => [['period' => 'yesterday'], ['امبارح بالليل']],
        'last 24 hours: today and yesterday' => [['period' => 'last_24_hours'], ['بعد نص الليل', 'امبارح بالليل']],
        'last 7 days: today and the 7 before it' => [
            ['period' => 'last_7_days'], ['بعد نص الليل', 'امبارح بالليل', 'أول امبارح', 'من 7 أيام'],
        ],
        'one day' => [['from' => '2026-12-16', 'to' => '2026-12-16'], ['امبارح بالليل']],
        'a range' => [['from' => '2026-12-09', 'to' => '2026-12-15'], ['أول امبارح', 'من 7 أيام', 'من 8 أيام']],
        'from alone: until today' => [['from' => '2026-12-16'], ['بعد نص الليل', 'امبارح بالليل']],
        'to alone: everything up to it' => [['to' => '2026-12-09'], ['من 8 أيام', 'السنة اللي فاتت']],
        'a quick pick before dates' => [['period' => 'yesterday', 'from' => '2026-12-09'], ['امبارح بالليل']],
    ]);

    it('searches all days for a name or a mobile', function (array $query) {
        searchEntry('نور حسن', '2026-12-17 11:00', ['IMG_71'], printed: 1, attributes: ['mobile' => '01012344899']);
        searchEntry('نور حسن', '2026-12-07 11:00', ['IMG_72'], printed: 1, attributes: ['mobile' => '01012344899']);
        searchEntry('نور حسن', '2025-12-07 11:00', attributes: ['mobile' => '01012344899']);
        $dates = fn (array $more = []): mixed => data_get(
            actingAs(searchUser())->get(route('search.index', [...$query, ...$more]))->assertOk()->inertiaProps(),
            'results.entries.*.date',
        );

        expect($dates())->toBe(['2026-12-17', '2026-12-07', '2025-12-07'])
            ->and($dates(['sort' => 'oldest']))->toBe(['2025-12-07', '2026-12-07', '2026-12-17'])
            ->and($dates(['photo_number' => '7']))->toBe(['2026-12-17', '2026-12-07'])
            ->and($dates(['status' => 'printed']))->toBe(['2026-12-17', '2026-12-07'])
            ->and($dates(['status' => 'waiting']))->toBe(['2025-12-07'])
            // Only a date narrows it.
            ->and($dates(['period' => 'today']))->toBe(['2026-12-17'])
            ->and($dates(['from' => '2026-12-07', 'to' => '2026-12-07']))->toBe(['2026-12-07'])
            ->and($dates(['to' => '2026-12-07']))->toBe(['2026-12-07', '2025-12-07'])
            // A backwards range is left out.
            ->and($dates(['from' => '2026-12-17', 'to' => '2026-12-16']))->toHaveCount(3);
    })->with([
        'a name' => [['name' => 'نور']],
        'a mobile' => [['mobile' => '4899']],
        'both' => [['name' => 'نور', 'mobile' => '4899']],
    ]);

    it('stays on today for a photo number, a print status or an empty name', function (array $query) {
        expect(found($query))->toBe(['بعد نص الليل']);
    })->with([
        [['photo_number' => 'IMG']], [['status' => 'not_printed']], [['name' => ' ', 'mobile' => '']],
    ]);

    it('moves today and the quick picks at midnight in Cairo', function () {
        travelTo(CarbonImmutable::parse('2026-12-18 00:00', 'Africa/Cairo'));

        expect(found())->toBe([])
            ->and(found(['period' => 'yesterday']))->toBe(['بعد نص الليل'])
            ->and(found(['from' => '2026-12-16', 'to' => '2026-12-16']))->toBe(['امبارح بالليل']);
    });

    it('says when a day was, with the year only for an earlier one', function () {
        $entries = data_get(actingAs(searchUser())->get(route('search.index', ['older' => 1]))->inertiaProps(), 'results.entries');

        expect(data_get($entries, '1.isYesterday'))->toBeTrue()
            ->and(data_get($entries, '2.isThisYear'))->toBeTrue()
            ->and(data_get($entries, '5.isThisYear'))->toBeFalse();
    });
});

describe('a wrong filter', function () {
    beforeEach(function () {
        searchEntry('النهاردة', '2026-12-17 10:00', ['IMG_1']);
        searchEntry('امبارح', '2026-12-16 10:00', ['IMG_2']);
    });

    it('is left out, with its line, and the rest is searched', function (array $query, array $names, string $error) {
        expect(found($query))->toBe($names);

        actingAs(searchUser())->get(route('search.index', $query))
            ->assertInertia(fn (Assert $page) => $page->where('filters.error', $error));
    })->with([
        'a day after today' => [['from' => '2026-12-18'], ['النهاردة'], 'invalid'],
        'not a day' => [['to' => '2026-02-31', 'period' => 'yesterday'], ['امبارح'], 'invalid'],
        'an unknown status' => [['status' => 'lost', 'older' => 1], ['النهاردة', 'امبارح'], 'invalid'],
        'an unknown period' => [['period' => 'last_year'], ['النهاردة'], 'invalid'],
        'an unknown sort' => [['sort' => 'name', 'older' => 1], ['النهاردة', 'امبارح'], 'invalid'],
        'a list as text' => [['name' => ['x'], 'photo_number' => ['y']], ['النهاردة'], 'invalid'],
        'a backwards range' => [['from' => '2026-12-17', 'to' => '2026-12-16'], ['النهاردة'], 'range'],
    ]);

    it('shows a backwards range as it was typed', function () {
        actingAs(searchUser())
            ->get(route('search.index', ['from' => '2026-12-17', 'to' => '2026-12-16']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.from', '2026-12-17')
                ->where('filters.to', '2026-12-16'));
    });

    it('says nothing about a wrong page or older', function (array $query) {
        actingAs(searchUser())->get(route('search.index', $query))
            ->assertInertia(fn (Assert $page) => $page
                ->where('results.total', 1)
                ->where('filters.page', 1)
                ->where('filters.older', false)
                ->where('filters.error', null));
    })->with([
        [['page' => 0]], [['page' => 'x']], [['page' => 10001]], [['older' => 'x']], [['page' => ['1'], 'older' => ['1']]],
    ]);
});

describe('50 at a time', function () {
    beforeEach(function () {
        // All in the same second: the order still has to be the same.
        foreach (range(1, 60) as $number) {
            searchEntry("عميل {$number}", '2026-12-16 10:00', ["IMG_{$number}"]);
        }
    });

    it('adds the next 50, with the count of all', function (array $query) {
        actingAs(searchUser())->get(route('search.index', $query))
            ->assertInertia(fn (Assert $page) => $page
                ->has('results.entries', 50)
                ->where('results.entries.0.name', 'عميل 60')
                ->where('results.total', 60));

        $all = found([...$query, 'page' => 2]);

        expect($all)->toHaveCount(60)
            ->and($all[59])->toBe('عميل 1')
            ->and(found([...$query, 'page' => 2, 'sort' => 'oldest'])[0])->toBe('عميل 1');
    })->with([
        'with a date' => [['period' => 'yesterday']],
        'without a date' => [['older' => 1]],
        'by name' => [['name' => 'عميل']],
    ]);
});

describe('the print status from a result', function () {
    it('brings an entry set back to the ready list of its day again', function () {
        $entry = searchEntry('يوسف', '2026-12-17 10:00', ['IMG_0482']);
        $photo = PhotoNumber::query()->sole();
        $user = searchUser();
        $ready = fn (): mixed => data_get(actingAs($user)->get(route('entries.ready'))->inertiaProps(), 'entries.*.name');
        $change = fn (array $printed) => actingAs($user)
            ->from(route('search.index', ['photo_number' => '0482', 'status' => 'printed']))
            ->put(route('entries.print-status.update', $entry), ['version' => $entry->refresh()->version, 'printed' => $printed])
            ->assertRedirect(route('search.index', ['photo_number' => '0482', 'status' => 'printed']));

        $change([$photo->id]);
        expect($ready())->toBe([])
            ->and(found(['status' => 'printed'], $user))->toBe(['يوسف']);

        $change([]);
        expect($ready())->toBe(['يوسف'])
            // It leaves the results it no longer fits (D2-57 l).
            ->and(found(['status' => 'printed'], $user))->toBe([]);
    });
});
