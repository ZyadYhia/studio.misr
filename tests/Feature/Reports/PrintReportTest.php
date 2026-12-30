<?php

use App\Enums\Permission;
use App\Enums\PrintAction;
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
 * The owner's printing report (T-015; PRD 00 D16; PRD 02 D2-33, D2-34, D2-45,
 * D2-46, D2-53, D2-58; PRD 03 D3-13, D3-54).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    travelTo(CarbonImmutable::parse('2026-12-17 12:30', 'Africa/Cairo'));
});

function reportUser(Role|string $role = Role::StudioOwner, string $name = 'صاحب الاستوديو'): User
{
    return User::factory()->create(['name' => $name])->assignRole($role instanceof Role ? $role->value : $role);
}

/** A photo with its number, whose entry was entered at a Cairo time. */
function reportPhoto(string $number = 'IMG_0482', string $name = 'يوسف أحمد', string $enteredAt = '2026-12-17 11:52'): PhotoNumber
{
    return PhotoNumber::factory()->create([
        'entry_id' => Entry::factory()->create([
            'name' => $name,
            'created_at' => CarbonImmutable::parse($enteredAt, 'Africa/Cairo')->utc(),
        ])->id,
        'full_number' => $number,
    ]);
}

/** Marks a photo printed (or back) at a Cairo time. */
function reportPrint(
    PhotoNumber $photo,
    User $by,
    string $at = '2026-12-17 12:00',
    PrintAction $action = PrintAction::Printed,
): PrintEvent {
    return PrintEvent::factory()->create([
        'photo_number_id' => $photo->id,
        'user_id' => $by->id,
        'action' => $action,
        'created_at' => CarbonImmutable::parse($at, 'Africa/Cairo')->utc(),
    ]);
}

/**
 * The page's props for a query.
 *
 * @param  array<mixed>  $query  As route() takes it.
 * @return array<mixed>
 */
function reportProps(array $query = []): array
{
    $user = User::query()->where('username', 'report-reader')->first()
        ?? User::factory()->create(['username' => 'report-reader'])->assignRole(Role::StudioOwner->value);

    $props = actingAs($user)->get(route('reports.printing', $query))->assertOk()->inertiaProps();

    return is_array($props) ? $props : [];
}

describe('opening the report', function () {
    it('opens for the owner and the super admin, on today', function (Role $role) {
        actingAs(reportUser($role))
            ->get(route('reports.printing'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reports/printing/index')
                ->where('report', [
                    'from' => '2026-12-17',
                    'to' => '2026-12-17',
                    'total' => 0,
                    'staff' => [],
                    'names' => [],
                ])
                ->where('filters', [
                    'period' => 'today',
                    'day' => null,
                    'from' => null,
                    'to' => null,
                    'sort' => 'newest',
                    'page' => 1,
                    'today' => '2026-12-17',
                    'error' => null,
                ]));
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('is refused for staff', function () {
        actingAs(reportUser(Role::Staff))->get(route('reports.printing'))->assertForbidden();
    });

    it('sends "عميل" back to the customer form', function () {
        actingAs(reportUser(Role::Client))->get(route('reports.printing'))->assertRedirect(route('entries.create'));
    });

    it('opens for any role with "View printing report"', function () {
        RoleModel::findOrCreate('Accountant')->syncPermissions([Permission::ViewPrintingReport->value]);

        actingAs(reportUser('Accountant'))->get(route('reports.printing'))->assertOk();
    });

    it('sends a guest to the login page', function () {
        get(route('reports.printing'))->assertRedirect(route('login'));
    });

    it('records nothing in the activity history', function () {
        $user = reportUser();
        $before = Activity::query()->count();

        actingAs($user)->get(route('reports.printing', ['period' => 'last_7_days']))->assertOk();

        expect(Activity::query()->count())->toBe($before);
    });
});

describe('what is counted', function () {
    it('counts photos, every printing of them, and no set back', function () {
        $karim = reportUser(Role::Staff, 'كريم عادل');
        $entry = Entry::factory()->create(['photos_expected' => 3]);
        $photos = PhotoNumber::factory()->count(3)->create(['entry_id' => $entry->id]);

        // Two of the entry's three photos; one is set back and printed again.
        reportPrint($photos[0], $karim, '2026-12-17 10:00');
        reportPrint($photos[1], $karim, '2026-12-17 10:00');
        reportPrint($photos[1], $karim, '2026-12-17 10:05', PrintAction::Unprinted);
        reportPrint($photos[1], $karim, '2026-12-17 10:10');

        $props = reportProps();

        expect(data_get($props, 'report.total'))->toBe(3)
            ->and(data_get($props, 'report.staff'))->toBe([
                ['id' => $karim->id, 'name' => 'كريم عادل', 'count' => 3],
            ])
            // One row per printing.
            ->and(data_get($props, 'report.names'))->toHaveCount(3);
    });

    it('keeps a printing whose photo was set back later', function () {
        $photo = reportPhoto();
        $karim = reportUser(Role::Staff);
        reportPrint($photo, $karim, '2026-12-17 10:00');
        reportPrint($photo, $karim, '2026-12-17 10:05', PrintAction::Unprinted);

        $props = reportProps();

        expect(data_get($props, 'report.total'))->toBe(1)
            ->and(data_get($props, 'report.names.*.photoNumber'))->toBe(['IMG_0482']);
    });

    it('lists everyone who printed, the highest count first, then by name', function () {
        $counts = [
            [reportUser(Role::Staff, 'كريم عادل'), 2],
            [reportUser(Role::Staff, 'حسام فتحي'), 2],
            [reportUser(Role::StudioOwner, 'منى'), 3],
            [tap(reportUser(Role::Staff, 'محمود سامي'))->update(['is_active' => false]), 1],
        ];
        reportUser(Role::Staff, 'لم يطبع');

        foreach ($counts as [$user, $count]) {
            foreach (range(1, $count) as $ignored) {
                reportPrint(PhotoNumber::factory()->create(), $user);
            }
        }

        $props = reportProps();
        $staff = data_get($props, 'report.staff');

        expect(data_get($props, 'report.staff.*.name'))->toBe(['منى', 'حسام فتحي', 'كريم عادل', 'محمود سامي'])
            ->and(data_get($props, 'report.staff.*.count'))->toBe([3, 2, 2, 1])
            ->and(data_get($props, 'report.total'))->toBe(array_sum(array_column(is_array($staff) ? $staff : [], 'count')));
    });
});

describe('the period', function () {
    beforeEach(function () {
        $user = reportUser(Role::Staff);

        // Named by when they were printed, in Cairo time (UTC+2 in winter).
        foreach ([
            '2026-11-28 12:00',
            '2026-12-09 23:59',
            '2026-12-10 00:00',
            '2026-12-15 23:59',
            '2026-12-16 00:00',
            '2026-12-16 23:59',
            '2026-12-17 00:00',
            '2026-12-17 01:30',
        ] as $at) {
            reportPrint(reportPhoto($at), $user, $at);
        }
    });

    it('counts whole Cairo days', function (array $query, ?string $from, ?string $to, int $total) {
        $props = reportProps($query);

        expect(data_get($props, 'report.total'))->toBe($total)
            ->and(data_get($props, 'report.names'))->toHaveCount($total)
            ->and(data_get($props, 'report.from'))->toBe($from)
            ->and(data_get($props, 'report.to'))->toBe($to)
            ->and(data_get($props, 'filters.error'))->toBeNull();
    })->with([
        'today' => [[], '2026-12-17', '2026-12-17', 2],
        'yesterday' => [['period' => 'yesterday'], '2026-12-16', '2026-12-16', 2],
        'last 7 days: today and the 7 before it' => [['period' => 'last_7_days'], '2026-12-10', '2026-12-17', 6],
        'a day' => [['period' => 'day', 'day' => '2026-12-15'], '2026-12-15', '2026-12-15', 1],
        'a range' => [['period' => 'range', 'from' => '2026-12-09', 'to' => '2026-12-15'], '2026-12-09', '2026-12-15', 3],
        'a range of one day' => [['period' => 'range', 'from' => '2026-12-16', 'to' => '2026-12-16'], '2026-12-16', '2026-12-16', 2],
        '"from" alone, until today' => [['period' => 'range', 'from' => '2026-12-16'], '2026-12-16', null, 4],
        '"to" alone, from the start' => [['period' => 'range', 'to' => '2026-12-09'], null, '2026-12-09', 2],
        'a day with no printings' => [['period' => 'day', 'day' => '2026-12-13'], '2026-12-13', '2026-12-13', 0],
        'a day without its date: today' => [['period' => 'day'], '2026-12-17', '2026-12-17', 2],
        'a range without its dates: today' => [['period' => 'range'], '2026-12-17', '2026-12-17', 2],
        'dates of another period are ignored' => [['period' => 'yesterday', 'day' => '2026-12-10', 'from' => 'x'], '2026-12-16', '2026-12-16', 2],
    ]);

    it('shows today under the line for a wrong value', function (array $query) {
        $props = reportProps($query);

        expect(data_get($props, 'filters.error'))->toBe('invalid')
            ->and(data_get($props, 'filters.period'))->toBe('today')
            ->and(data_get($props, 'filters.from'))->toBeNull()
            ->and(data_get($props, 'report.from'))->toBe('2026-12-17')
            ->and(data_get($props, 'report.total'))->toBe(2);
    })->with([
        'an unknown period' => [['period' => 'last_year']],
        'a period that is not text' => [['period' => ['today']]],
        'a day after today' => [['period' => 'day', 'day' => '2026-12-18']],
        'a day that does not exist' => [['period' => 'day', 'day' => '2026-02-30']],
        'a wrong end of a range' => [['period' => 'range', 'from' => '2026-12-10', 'to' => 'tomorrow']],
        'a day that is not text' => [['period' => 'day', 'day' => ['2026-12-10']]],
    ]);

    it('shows today and keeps the typed dates for a backwards range', function () {
        $props = reportProps(['period' => 'range', 'from' => '2026-12-16', 'to' => '2026-12-10']);

        expect(data_get($props, 'filters'))->toMatchArray([
            'period' => 'range',
            'from' => '2026-12-16',
            'to' => '2026-12-10',
            'error' => 'range',
        ])
            ->and(data_get($props, 'report.from'))->toBe('2026-12-17')
            ->and(data_get($props, 'report.total'))->toBe(2);
    });

    it('counts whole days around the start of summer time, a day without a midnight', function () {
        // Friday 24 April 2026 starts at 01:00 in Cairo.
        travelTo(CarbonImmutable::parse('2026-04-24 12:00', 'Africa/Cairo'));
        $user = reportUser(Role::Staff);

        foreach (['2026-04-17 00:30', '2026-04-23 00:30', '2026-04-24 01:30', '2026-04-25 00:30'] as $at) {
            reportPrint(reportPhoto($at), $user, $at);
        }

        $numbers = fn (array $query): mixed => data_get(reportProps($query), 'report.names.*.photoNumber');

        expect($numbers([]))->toBe(['2026-04-24 01:30'])
            ->and($numbers(['period' => 'yesterday']))->toBe(['2026-04-23 00:30'])
            ->and($numbers(['period' => 'last_7_days', 'sort' => 'oldest']))
            ->toBe(['2026-04-17 00:30', '2026-04-23 00:30', '2026-04-24 01:30']);
    });

    it('moves the quick picks to the new day at midnight', function () {
        travelTo(CarbonImmutable::parse('2026-12-17 23:59', 'Africa/Cairo'));

        expect(data_get(reportProps(), 'report.total'))->toBe(2);

        travelTo(CarbonImmutable::parse('2026-12-18 00:01', 'Africa/Cairo'));

        expect(data_get(reportProps(), 'report.total'))->toBe(0)
            ->and(data_get(reportProps(), 'filters.today'))->toBe('2026-12-18')
            ->and(data_get(reportProps(['period' => 'yesterday']), 'report.total'))->toBe(2)
            ->and(data_get(reportProps(['period' => 'last_7_days']), 'report.from'))->toBe('2026-12-11');
    });
});

describe('the customer names', function () {
    it('shows the name, photo number, entry time and who printed it', function () {
        $printed = reportPrint(reportPhoto(), reportUser(Role::Staff, 'كريم عادل'));

        expect(data_get(reportProps(), 'report.names'))->toBe([[
            'id' => $printed->id,
            'name' => 'يوسف أحمد',
            'photoNumber' => 'IMG_0482',
            'date' => '2026-12-17',
            'time' => '11:52',
            'isToday' => true,
            'isYesterday' => false,
            'isThisYear' => true,
            'printedBy' => 'كريم عادل',
        ]]);
    });

    it('sorts by when the entry was entered, newest first', function () {
        $user = reportUser(Role::Staff);
        $new = reportPhoto('IMG_3', 'الجديد', '2026-12-17 09:00');
        $old = reportPhoto('IMG_1', 'القديم', '2026-12-15 09:00');
        $middle = reportPhoto('IMG_2', 'الأوسط', '2026-12-16 09:00');

        // Printed in another order.
        reportPrint($new, $user, '2026-12-17 10:00');
        reportPrint($old, $user, '2026-12-17 11:00');
        reportPrint($middle, $user, '2026-12-17 12:00');

        expect(data_get(reportProps(), 'report.names.*.name'))->toBe(['الجديد', 'الأوسط', 'القديم'])
            ->and(data_get(reportProps(['sort' => 'oldest']), 'report.names.*.name'))->toBe(['القديم', 'الأوسط', 'الجديد']);
    });

    it('shows 50 at a time, with the total of all', function () {
        $user = reportUser(Role::Staff);
        $photo = reportPhoto();

        foreach (range(1, 51) as $ignored) {
            reportPrint($photo, $user);
        }

        expect(data_get(reportProps(), 'report.names'))->toHaveCount(50)
            ->and(data_get(reportProps(), 'report.total'))->toBe(51)
            ->and(data_get(reportProps(['page' => 2]), 'report.names'))->toHaveCount(51);
    });

    it('takes a wrong page as the first, without a line', function (mixed $page) {
        $props = reportProps(['page' => $page]);

        expect(data_get($props, 'filters.page'))->toBe(1)
            ->and(data_get($props, 'filters.error'))->toBeNull();
    })->with(['0', 'x', '10001']);
});
