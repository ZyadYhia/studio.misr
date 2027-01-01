<?php

use App\Contracts\Services\ActivityHistoryServiceContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\ActivityFilterData;
use App\DataTransferObjects\Output\ActivityPageData;
use App\DataTransferObjects\Output\ActivityRowData;
use App\Enums\Permission;
use App\Enums\Role;
use App\Enums\Screen;
use App\Events\ActivityLog\ActivityRecorded;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route as RouteFacade;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role as RoleModel;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\seed;
use function Pest\Laravel\travelTo;

/*
 * The activity history screen (PRD 03 D3-23, D3-24, D3-36, D3-51 – D3-53;
 * PRD 02 D2-45; TDR-010, TDR-011, TDR-018; T-016).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);

    app()->instance('request', Request::create('/accounts', 'POST', server: [
        'REMOTE_ADDR' => '192.168.1.21',
        'HTTP_USER_AGENT' => 'Mozilla/5.0 (Windows NT 10.0) Chrome/131',
    ]));
});

/**
 * @param  array<string, mixed>  $attributes
 */
function historyUser(Role $role, array $attributes = []): User
{
    return User::factory()->create($attributes)->assignRole($role->value);
}

/**
 * Writes one row through the only writer, ActivityLogService (TDR-011).
 *
 * @param  array<string, mixed>  $old
 * @param  array<string, mixed>  $new
 */
function logAction(string $action, ?User $causer = null, ?Model $subject = null, array $old = [], array $new = []): void
{
    app(ActivityLogServiceContract::class)->record(new ActivityData(
        action: $action,
        causer: $causer,
        subject: $subject,
        old: $old,
        new: $new,
    ));
}

/**
 * @param  array<string, mixed>  $query
 * @return list<string>
 */
function historyActions(User $viewer, array $query = []): array
{
    $actions = [];

    actingAs($viewer)
        ->get(route(Screen::ActivityHistory->value, $query))
        ->assertOk()
        ->assertInertia(function (Assert $page) use (&$actions): void {
            $page->component('activity/index')
                ->where('activities.rows', function (Collection $rows) use (&$actions): bool {
                    $actions = array_values($rows
                        ->map(fn (mixed $row): string => is_array($row) && is_string($row['action'] ?? null) ? $row['action'] : '')
                        ->all());

                    return true;
                });
        });

    return $actions;
}

describe('who may see it', function () {
    it('opens for the studio owner and the super admin', function (Role $role) {
        actingAs(historyUser($role))
            ->get(route(Screen::ActivityHistory->value))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('activity/index'));
    })->with([Role::StudioOwner, Role::SuperAdmin]);

    it('refuses staff with a 403', function () {
        actingAs(historyUser(Role::Staff))
            ->get(route(Screen::ActivityHistory->value))
            ->assertForbidden();
    });

    it('sends the "عميل" account back to the customer form', function () {
        actingAs(historyUser(Role::Client))
            ->get(route(Screen::ActivityHistory->value))
            ->assertRedirect(route(Screen::CustomerEntry->value));
    });

    it('sends a guest to log in', function () {
        get(route(Screen::ActivityHistory->value))->assertRedirect(route('login'));
    });

    it('has no route that changes or removes a row (TDR-010)', function () {
        $routes = collect(RouteFacade::getRoutes()->getRoutes())
            ->filter(fn (Route $route) => str_starts_with($route->uri(), 'activity'));

        expect($routes)->toHaveCount(1)
            ->and($routes->first()?->methods())->toEqualCanonicalizing(['GET', 'HEAD']);
    });
});

describe('what a row shows', function () {
    it('shows the action, who, role, Cairo time, account, IP, user agent and subject', function () {
        $owner = historyUser(Role::StudioOwner, ['name' => 'محمود سامي', 'username' => 'mahmoud']);
        $staff = historyUser(Role::Staff, ['name' => 'كريم عادل', 'username' => 'karim']);

        // 22:30 UTC on 16 December is 00:30 on 17 December in Cairo (UTC+2).
        travelTo(CarbonImmutable::parse('2026-12-16 22:30:00', 'UTC'));
        logAction('account.disabled', $owner, $staff, ['is_active' => true], ['is_active' => false]);
        travelTo(CarbonImmutable::parse('2026-12-17 08:00:00', 'UTC'));

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->component('activity/index')
                ->where('activities.total', 1)
                ->where('activities.rows.0.action', 'account.disabled')
                ->where('activities.rows.0.group', 'accounts')
                ->where('activities.rows.0.date', '2026-12-17')
                ->where('activities.rows.0.time', '00:30')
                ->where('activities.rows.0.isToday', true)
                ->where('activities.rows.0.userName', 'محمود سامي')
                ->where('activities.rows.0.role', 'studio_owner')
                ->where('activities.rows.0.account', 'mahmoud')
                ->where('activities.rows.0.ip', '192.168.1.21')
                ->where('activities.rows.0.userAgent', 'Mozilla/5.0 (Windows NT 10.0) Chrome/131')
                ->where('activities.rows.0.subjectName', 'كريم عادل')
                ->where('activities.rows.0.subjectLabel', null)
                ->where('activities.rows.0.changes', [
                    ['field' => 'is_active', 'old' => 'true', 'new' => 'false', 'hidden' => false],
                ]));
    });

    it('marks rows of an earlier Cairo day as not today', function () {
        $owner = historyUser(Role::StudioOwner);

        travelTo(CarbonImmutable::parse('2026-12-16 21:59:00', 'UTC'));
        logAction('auth.logged_in', $owner, $owner);
        travelTo(CarbonImmutable::parse('2026-12-17 08:00:00', 'UTC'));

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.date', '2026-12-16')
                ->where('activities.rows.0.time', '23:59')
                ->where('activities.rows.0.isToday', false));
    });

    it('shows an entry subject with its photo numbers', function () {
        $owner = historyUser(Role::StudioOwner);
        $entry = Entry::factory()->create(['name' => 'يوسف أحمد']);
        PhotoNumber::factory()->for($entry)->create(['prefix' => 'IMG_', 'number' => '0482', 'full_number' => 'IMG_0482']);

        logAction('entry.edited', $owner, $entry, ['extra_1' => 'مواليد 2007'], ['extra_1' => 'مواليد 2008']);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.subjectName', 'يوسف أحمد')
                ->where('activities.rows.0.photoNumbers', ['IMG_0482'])
                ->where('activities.rows.0.changes', [
                    ['field' => 'extra_1', 'old' => 'مواليد 2007', 'new' => 'مواليد 2008', 'hidden' => false],
                ]));
    });

    it('labels rows that have no named subject (D3-53)', function () {
        $owner = historyUser(Role::StudioOwner);
        $prefix = PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

        logAction('photo_number_prefix.updated', $owner, $prefix, ['value' => 'IMG_'], ['value' => 'DSC_']);
        logAction('backup.upload_failed', new: ['error' => 'Drive is full']);
        logAction('backup.failed', new: ['error' => 'Disk is full']);
        logAction('auth.login_failed', new: ['username' => 'nobody', 'reason' => 'unknown_username']);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['sort' => 'oldest']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.subjectLabel', 'photo_number_prefixes')
                ->where('activities.rows.1.subjectLabel', 'google_drive_upload')
                ->where('activities.rows.1.userName', null)
                ->where('activities.rows.2.subjectLabel', 'backup_copy')
                ->where('activities.rows.3.subjectName', 'nobody')
                ->where('activities.rows.3.subjectLabel', null)
                ->where('activities.rows.3.changes', [
                    ['field' => 'username', 'old' => null, 'new' => 'nobody', 'hidden' => false],
                    ['field' => 'reason', 'old' => null, 'new' => 'unknown_username', 'hidden' => false],
                ]));
    });

    it('shows the end of a lock in Cairo time', function () {
        $owner = historyUser(Role::StudioOwner);
        $staff = historyUser(Role::Staff);

        logAction('auth.locked', $staff, $staff, new: ['locked_until' => '2026-12-17T08:03:00+00:00']);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.changes.0.new', '2026-12-17 10:03'));
    });

    it('hands the page output DTOs only, never models', function () {
        logAction('auth.logged_in', historyUser(Role::Staff));

        $page = app(ActivityHistoryServiceContract::class)->page(new ActivityFilterData);

        expect($page)->toBeInstanceOf(ActivityPageData::class)
            ->and($page->rows)->each->toBeInstanceOf(ActivityRowData::class);
    });
});

describe('the mobile (D3-61)', function () {
    beforeEach(function () {
        $entry = Entry::factory()->create(['name' => 'مريم خالد']);
        logAction('entry.created', subject: $entry, new: ['name' => 'مريم خالد', 'mobile' => '01012344821']);
        logAction('entry.edited', subject: $entry,
            old: ['extra_1' => 'مواليد 2007', 'mobile' => '01012344821'],
            new: ['extra_1' => 'مواليد 2008', 'mobile' => '01155667710']);
    });

    it('is hidden without "See customer mobile", and its values are not sent', function () {
        RoleModel::findOrCreate('Auditor')->syncPermissions([Permission::ViewActivityHistory->value]);

        actingAs(User::factory()->create()->assignRole('Auditor'))
            ->get(route(Screen::ActivityHistory->value, ['sort' => 'oldest']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.changes', [
                    ['field' => 'name', 'old' => null, 'new' => 'مريم خالد', 'hidden' => false],
                    ['field' => 'mobile', 'old' => null, 'new' => null, 'hidden' => true],
                ])
                ->where('activities.rows.1.changes', [
                    ['field' => 'extra_1', 'old' => 'مواليد 2007', 'new' => 'مواليد 2008', 'hidden' => false],
                    ['field' => 'mobile', 'old' => null, 'new' => null, 'hidden' => true],
                ]))
            ->assertDontSee('01012344821')
            ->assertDontSee('01155667710');
    });

    it('shows with its old and new values to the studio owner and the super admin', function (Role $role) {
        actingAs(historyUser($role))
            ->get(route(Screen::ActivityHistory->value, ['sort' => 'oldest']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.changes.1', ['field' => 'mobile', 'old' => null, 'new' => '01012344821', 'hidden' => false])
                ->where('activities.rows.1.changes.1', ['field' => 'mobile', 'old' => '01012344821', 'new' => '01155667710', 'hidden' => false]));
    })->with([Role::StudioOwner, Role::SuperAdmin]);
});

describe('order and paging', function () {
    it('lists newest first by default, 50 a page, and the sort dropdown switches it', function () {
        $owner = historyUser(Role::StudioOwner);

        foreach (range(1, 51) as $minute) {
            travelTo(CarbonImmutable::parse('2026-12-17 08:00:00', 'UTC')->addMinutes($minute));
            logAction($minute === 1 ? 'auth.logged_in' : ($minute === 51 ? 'auth.logged_out' : 'auth.login_failed'), $owner);
        }

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.sort', 'newest')
                ->has('activities.rows', 50)
                ->where('activities.rows.0.action', 'auth.logged_out')
                ->where('activities.total', 51)
                ->where('activities.from', 1)
                ->where('activities.to', 50)
                ->where('activities.hasPrevious', false)
                ->where('activities.hasNext', true));

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['page' => 2]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('activities.rows', 1)
                ->where('activities.rows.0.action', 'auth.logged_in')
                ->where('activities.hasPrevious', true)
                ->where('activities.hasNext', false));

        // The sort is kept while paging (PRD 02 D2-45).
        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['sort' => 'oldest', 'page' => 2]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.sort', 'oldest')
                ->has('activities.rows', 1)
                ->where('activities.rows.0.action', 'auth.logged_out'));
    });
});

describe('filters', function () {
    it('filters by user, and by «النظام» for rows with no user', function () {
        $owner = historyUser(Role::StudioOwner);
        $staff = historyUser(Role::Staff);

        logAction('auth.logged_in', $staff);
        logAction('auth.logged_out', $owner);
        logAction('backup.failed');

        expect(historyActions($owner, ['user' => $staff->id]))->toBe(['auth.logged_in'])
            ->and(historyActions($owner, ['user' => 'system']))->toBe(['backup.failed']);
    });

    it('filters by action group (D3-51)', function () {
        $owner = historyUser(Role::StudioOwner);

        logAction('auth.logged_in', $owner);
        logAction('account.created', $owner, $owner);
        logAction('auth.login_reset', $owner, $owner);
        logAction('auth.logged_out', $owner);

        expect(historyActions($owner, ['group' => 'accounts']))->toBe(['auth.login_reset', 'account.created'])
            ->and(historyActions($owner, ['group' => 'log_in_and_out']))->toBe(['auth.logged_out', 'auth.logged_in'])
            ->and(historyActions($owner, ['group' => 'entry_created']))->toBe([]);
    });

    it('filters by Cairo day or range', function () {
        $owner = historyUser(Role::StudioOwner);

        // 16 Dec 21:59 UTC = 16 Dec 23:59 Cairo; 16 Dec 22:00 UTC = 17 Dec 00:00 Cairo.
        travelTo(CarbonImmutable::parse('2026-12-16 21:59:00', 'UTC'));
        logAction('auth.logged_in', $owner);
        travelTo(CarbonImmutable::parse('2026-12-16 22:00:00', 'UTC'));
        logAction('auth.logged_out', $owner);
        travelTo(CarbonImmutable::parse('2026-12-18 21:59:00', 'UTC'));
        logAction('auth.login_failed', $owner);

        expect(historyActions($owner, ['from' => '2026-12-17', 'to' => '2026-12-17']))->toBe(['auth.logged_out'])
            ->and(historyActions($owner, ['from' => '2026-12-16', 'to' => '2026-12-16']))->toBe(['auth.logged_in'])
            ->and(historyActions($owner, ['from' => '2026-12-17', 'to' => '2026-12-18']))->toBe(['auth.login_failed', 'auth.logged_out']);
    });

    it('filters by a photo number the entry has, as a "contains" match', function () {
        $owner = historyUser(Role::StudioOwner);
        $first = Entry::factory()->create();
        $second = Entry::factory()->create();
        PhotoNumber::factory()->for($first)->create(['full_number' => 'IMG_0482']);
        PhotoNumber::factory()->for($second)->create(['full_number' => 'IMG_0479']);

        logAction('entry.created', $owner, $first);
        logAction('entry.edited', $owner, $second);
        logAction('auth.logged_in', $owner);

        expect(historyActions($owner, ['photo_number' => '0482']))->toBe(['entry.created'])
            ->and(historyActions($owner, ['photo_number' => 'IMG_04']))->toBe(['entry.edited', 'entry.created'])
            // "_" is a plain character, not a wildcard.
            ->and(historyActions($owner, ['photo_number' => 'G_0']))->toBe(['entry.edited', 'entry.created'])
            ->and(historyActions($owner, ['photo_number' => 'GX0']))->toBe([]);
    });

    it('shows one entry\'s history from the per-entry link', function () {
        $owner = historyUser(Role::StudioOwner);
        $entry = Entry::factory()->create(['name' => 'يوسف أحمد']);
        PhotoNumber::factory()->for($entry)->create(['full_number' => 'IMG_0482']);

        logAction('entry.created', $owner, $entry);
        logAction('entry.edited', $owner, Entry::factory()->create());

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['entry' => $entry->id]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.total', 1)
                ->where('activities.rows.0.action', 'entry.created')
                ->where('filters.entry', $entry->id)
                ->where('entry', ['id' => $entry->id, 'name' => 'يوسف أحمد', 'photoNumbers' => ['IMG_0482']]));
    });

    it('combines filters and keeps them while paging', function () {
        $owner = historyUser(Role::StudioOwner);
        $staff = historyUser(Role::Staff);

        logAction('auth.logged_in', $staff);
        logAction('auth.logged_in', $owner);
        logAction('auth.login_failed', $staff);

        expect(historyActions($owner, ['user' => $staff->id, 'group' => 'log_in_and_out', 'sort' => 'oldest', 'page' => 1]))
            ->toBe(['auth.logged_in']);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['user' => $staff->id, 'group' => 'log_in_and_out', 'sort' => 'oldest']))
            ->assertInertia(fn (Assert $page) => $page->where('filters', [
                'user' => (string) $staff->id,
                'group' => 'log_in_and_out',
                'from' => null,
                'to' => null,
                'photoNumber' => null,
                'entry' => null,
                'sort' => 'oldest',
                'error' => null,
            ]));
    });

    it('leaves out a filter that is not valid, says so, and keeps the others (D3-54)', function (array $query, string $key, mixed $shown) {
        $owner = historyUser(Role::StudioOwner);
        logAction('auth.logged_in', $owner);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, [...$query, 'group' => 'log_in_and_out']))
            ->assertOk()
            ->assertSessionHasNoErrors()
            ->assertInertia(fn (Assert $page) => $page
                ->where("filters.{$key}", $shown)
                ->where('filters.error', 'invalid')
                ->where('filters.group', 'log_in_and_out')
                ->where('activities.total', 1));
    })->with([
        'bad date' => [['from' => '17-12-2026'], 'from', null],
        'unknown user' => [['user' => '999'], 'user', null],
        'user not a number' => [['user' => 'abc'], 'user', null],
        'unknown entry' => [['entry' => '999'], 'entry', null],
        'unknown sort' => [['sort' => 'random'], 'sort', 'newest'],
        'photo number not text' => [['photo_number' => ['IMG']], 'photoNumber', null],
    ]);

    it('leaves out an unknown action type with a message, and opens page 1 for a page below 1 (D3-54)', function () {
        $owner = historyUser(Role::StudioOwner);
        logAction('auth.logged_in', $owner);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['group' => 'nope', 'page' => '0']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.group', null)
                ->where('filters.error', 'invalid')
                ->where('activities.page', 1)
                ->where('activities.total', 1));
    });

    it('opens page 1 without a message for a page below 1 (D3-54)', function () {
        $owner = historyUser(Role::StudioOwner);
        logAction('auth.logged_in', $owner);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['page' => '-3']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.error', null)
                ->where('activities.page', 1));
    });

    it('leaves out a "From" day after the "To" day, keeps it as typed and says so (D3-54)', function () {
        $owner = historyUser(Role::StudioOwner);

        travelTo(CarbonImmutable::parse('2026-12-17 10:00:00', 'UTC'));
        logAction('auth.logged_in', $owner);
        travelTo(CarbonImmutable::parse('2026-12-20 10:00:00', 'UTC'));
        logAction('auth.logged_out', $owner);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value, ['from' => '2026-12-18', 'to' => '2026-12-16', 'group' => 'log_in_and_out']))
            ->assertOk()
            ->assertSessionHasNoErrors()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.from', '2026-12-18')
                ->where('filters.to', '2026-12-16')
                ->where('filters.error', 'range')
                ->where('filters.group', 'log_in_and_out')
                // Both days are left out: every row of the other filters.
                ->where('activities.total', 2));
    });
});

describe('the user filter (D3-52)', function () {
    it('lists every account, disabled ones too, but super admins only for the super admin', function () {
        $owner = historyUser(Role::StudioOwner, ['name' => 'محمود سامي']);
        historyUser(Role::Staff, ['name' => 'حسام فتحي', 'is_active' => false]);
        $super = historyUser(Role::SuperAdmin, ['name' => 'زياد']);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->has('users', 2)
                ->where('users', fn (Collection $users): bool => $users->pluck('name')->contains('حسام فتحي')
                    && $users->pluck('name')->contains('محمود سامي')));

        actingAs($super)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page->has('users', 3));
    });

    it('still shows the owner every row a super admin did', function () {
        $owner = historyUser(Role::StudioOwner);
        $super = historyUser(Role::SuperAdmin, ['name' => 'زياد']);

        logAction('account.created', $super, $owner);

        actingAs($owner)
            ->get(route(Screen::ActivityHistory->value))
            ->assertInertia(fn (Assert $page) => $page
                ->where('activities.rows.0.userName', 'زياد')
                ->where('activities.rows.0.role', 'super_admin'));
    });
});

describe('live updates (TDR-018)', function () {
    it('tells open history screens once a new row is committed', function () {
        Event::fake([ActivityRecorded::class]);

        DB::transaction(function () {
            logAction('auth.logged_in', historyUser(Role::Staff));

            Event::assertNotDispatched(ActivityRecorded::class);
        });

        Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->broadcastOn()->name === 'private-history'
            && $event->broadcastAs() === 'activity.recorded'
            && $event->broadcastWith() === ['ids' => [Activity::query()->sole()->id]]);
    });

    it('sends nothing when the change is rolled back', function () {
        Event::fake([ActivityRecorded::class]);

        try {
            DB::transaction(function () {
                logAction('auth.logged_in', historyUser(Role::Staff));

                throw new RuntimeException('Saving failed.');
            });
        } catch (RuntimeException) {
        }

        Event::assertNotDispatched(ActivityRecorded::class);
    });
});
