<?php

use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\Enums\Role;
use App\Events\ActivityLog\ActivityRecorded;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;
use Spatie\Activitylog\Models\Activity;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\seed;

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);

    app()->instance('request', Request::create('/settings', 'POST', server: [
        'REMOTE_ADDR' => '192.168.1.20',
        'HTTP_USER_AGENT' => 'Mozilla/5.0 (iPad; Studio tablet)',
    ]));
});

/**
 * Two changes of one action, each with its own subject and values.
 *
 * @return list<ActivityData>
 */
function twoPrefixChanges(): array
{
    return [
        new ActivityData(
            action: 'photo_number_prefix.updated',
            subject: PhotoNumberPrefix::factory()->create(['value' => 'IMG_']),
            old: ['value' => 'IMG_'],
            new: ['value' => 'DSC_'],
        ),
        new ActivityData(
            action: 'photo_number_prefix.deleted',
            subject: PhotoNumberPrefix::factory()->create(['value' => 'PIC_']),
            old: ['value' => 'PIC_'],
        ),
    ];
}

it('records who, role, account, device, subject and old / new values', function () {
    $owner = User::factory()->create(['username' => 'owner1'])->assignRole(Role::StudioOwner);
    $prefix = PhotoNumberPrefix::factory()->create(['value' => 'IMG_']);

    app(ActivityLogServiceContract::class)->record(new ActivityData(
        action: 'photo_number_prefix.updated',
        causer: $owner,
        subject: $prefix,
        old: ['value' => 'IMG_'],
        new: ['value' => 'DSC_'],
    ));

    $activity = Activity::query()->sole();

    expect($activity->event)->toBe('photo_number_prefix.updated')
        ->and($activity->description)->toBe('photo_number_prefix.updated')
        ->and($activity->causer?->is($owner))->toBeTrue()
        ->and($activity->subject?->is($prefix))->toBeTrue()
        ->and($activity->properties?->all())->toBe([
            'role' => 'studio_owner',
            'account' => 'owner1',
            'ip' => '192.168.1.20',
            'user_agent' => 'Mozilla/5.0 (iPad; Studio tablet)',
        ])
        ->and($activity->attribute_changes?->all())->toBe([
            'old' => ['value' => 'IMG_'],
            'attributes' => ['value' => 'DSC_'],
        ])
        ->and($activity->created_at)->not->toBeNull();
});

it('uses the logged-in user when no causer is given', function () {
    $staff = User::factory()->create()->assignRole(Role::Staff);
    actingAs($staff);

    app(ActivityLogServiceContract::class)->record(new ActivityData(action: 'auth.logged_out'));

    $activity = Activity::query()->sole();

    expect($activity->causer?->is($staff))->toBeTrue()
        ->and($activity->properties?->get('role'))->toBe('staff')
        ->and($activity->attribute_changes?->all() ?? [])->toBe([]);
});

it('sends one live event with one ID for one row', function () {
    Event::fake([ActivityRecorded::class]);

    app(ActivityLogServiceContract::class)->record(new ActivityData(action: 'auth.logged_out'));

    Event::assertDispatchedTimes(ActivityRecorded::class, 1);
    Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->broadcastWith() === [
        'ids' => [Activity::query()->sole()->id],
    ]);
});

describe('several rows of one action (TDR-018, T-037)', function () {
    it('writes one row for each, in order, with its own subject and values', function () {
        $staff = User::factory()->create(['username' => 'staff1'])->assignRole(Role::Staff);
        actingAs($staff);
        $changes = twoPrefixChanges();

        app(ActivityLogServiceContract::class)->recordMany($changes);

        $rows = Activity::query()->orderBy('id')->get();

        expect($rows)->toHaveCount(2)
            ->and($rows->pluck('event')->all())->toBe(['photo_number_prefix.updated', 'photo_number_prefix.deleted'])
            ->and($rows[0]->subject?->is($changes[0]->subject))->toBeTrue()
            ->and($rows[1]->subject?->is($changes[1]->subject))->toBeTrue()
            ->and($rows[0]->attribute_changes?->all())->toBe(['old' => ['value' => 'IMG_'], 'attributes' => ['value' => 'DSC_']])
            ->and($rows[1]->attribute_changes?->all())->toBe(['old' => ['value' => 'PIC_'], 'attributes' => []]);

        foreach ($rows as $row) {
            expect($row->causer?->is($staff))->toBeTrue()
                ->and($row->properties?->all())->toBe([
                    'role' => 'staff',
                    'account' => 'staff1',
                    'ip' => '192.168.1.20',
                    'user_agent' => 'Mozilla/5.0 (iPad; Studio tablet)',
                ]);
        }
    });

    it('sends one live event with all the IDs, only after the commit', function () {
        Event::fake([ActivityRecorded::class]);

        DB::transaction(function () {
            app(ActivityLogServiceContract::class)->recordMany(twoPrefixChanges());

            Event::assertNotDispatched(ActivityRecorded::class);
        });

        $ids = Activity::query()->orderBy('id')->pluck('id')->all();

        expect($ids)->toHaveCount(2);
        Event::assertDispatchedTimes(ActivityRecorded::class, 1);
        Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->broadcastOn()->name === 'private-history'
            && $event->broadcastAs() === 'activity.recorded'
            && $event->broadcastWith() === ['ids' => $ids]);
    });

    it('writes and sends nothing for an empty list', function () {
        Event::fake([ActivityRecorded::class]);

        app(ActivityLogServiceContract::class)->recordMany([]);

        expect(Activity::query()->count())->toBe(0);
        Event::assertNotDispatched(ActivityRecorded::class);
    });

    it('leaves no row and sends nothing when the change is rolled back', function () {
        Event::fake([ActivityRecorded::class]);

        expect(fn () => DB::transaction(function () {
            app(ActivityLogServiceContract::class)->recordMany(twoPrefixChanges());

            throw new RuntimeException('Saving failed.');
        }))->toThrow(RuntimeException::class, 'Saving failed.');

        expect(Activity::query()->count())->toBe(0);
        Event::assertNotDispatched(ActivityRecorded::class);
    });

    it('keeps the rows when the live event can not be sent', function () {
        Exceptions::fake();
        Event::listen(ActivityRecorded::class, fn () => throw new RuntimeException('Reverb is down.'));

        app(ActivityLogServiceContract::class)->recordMany(twoPrefixChanges());

        expect(Activity::query()->count())->toBe(2);
        Exceptions::assertReported(fn (RuntimeException $exception) => $exception->getMessage() === 'Reverb is down.');
    });
});
