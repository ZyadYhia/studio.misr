<?php

use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Contracts\Services\PrintStatusServiceContract;
use App\DataTransferObjects\Input\ChangePrintStatusData;
use App\Enums\PrintAction;
use App\Enums\PrintStatus;
use App\Enums\Role;
use App\Events\ActivityLog\ActivityRecorded;
use App\Events\PrintStatusChanged;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\PrintEvent;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Event;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Symfony\Component\HttpFoundation\Response;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\put;
use function Pest\Laravel\seed;

/*
 * Marking photos printed and setting them back (T-025; PRD 02 D2-9, D2-32 –
 * D2-34, D2-37, D2-42, D2-51, D2-53, D2-55; PRD 03 D3-24, D3-51, D3-53;
 * TDR-011, TDR-018).
 */

beforeEach(function () {
    seed(RolesAndPermissionsSeeder::class);
    Event::fake([PrintStatusChanged::class, ActivityRecorded::class]);
});

function printUser(Role $role = Role::Staff): User
{
    return User::factory()->create()->assignRole($role->value);
}

/**
 * An entry with one photo number per given status.
 *
 * @param  list<bool>  $printed
 */
function printEntry(array $printed, ?int $expected = null): Entry
{
    $entry = Entry::factory()->create(['photos_expected' => $expected ?? count($printed)]);

    foreach ($printed as $index => $isPrinted) {
        PhotoNumber::factory()->create([
            'entry_id' => $entry->id,
            'full_number' => 'IMG_000'.($index + 1),
            'print_status' => $isPrinted ? PrintStatus::Printed : PrintStatus::NotPrinted,
        ]);
    }

    return $entry->refresh();
}

/** @return list<int> */
function photoIds(Entry $entry): array
{
    return array_values(PhotoNumber::query()->where('entry_id', $entry->id)->orderBy('id')->get()
        ->map(fn (PhotoNumber $photo): int => $photo->id)->all());
}

/** @return list<bool> */
function printedPhotos(Entry $entry): array
{
    return array_values(PhotoNumber::query()->where('entry_id', $entry->id)->orderBy('id')->get()
        ->map(fn (PhotoNumber $photo): bool => $photo->print_status === PrintStatus::Printed)->all());
}

/**
 * @param  list<int>  $printed
 * @return TestResponse<Response>
 */
function changePrint(Entry $entry, array $printed, ?User $user = null, ?int $version = null): TestResponse
{
    return actingAs($user ?? printUser())
        ->from(route('entries.waiting'))
        ->put(route('entries.print-status.update', $entry), [
            'version' => $version ?? $entry->refresh()->version,
            'printed' => $printed,
        ]);
}

/**
 * @param  list<array{id: int, version: int, photo_numbers?: list<int>}>  $entries
 * @return TestResponse<Response>
 */
function changePrints(PrintStatus $status, array $entries, ?User $user = null): TestResponse
{
    return actingAs($user ?? printUser())
        ->from(route('entries.waiting'))
        ->put(route('entries.print-status.update-many'), ['status' => $status->value, 'entries' => $entries]);
}

/**
 * What the screens get for an entry printEntry() made.
 *
 * @return array<string, mixed>
 */
function latestStatus(Entry $entry, string $status): array
{
    $printed = printedPhotos($entry);

    return [
        'entryId' => $entry->id,
        'version' => $entry->refresh()->version,
        'status' => $status,
        'photosPrinted' => count(array_filter($printed)),
        'photosExpected' => $entry->photos_expected,
        'photos' => array_map(fn (int $id, int $index): array => [
            'id' => $id,
            'fullNumber' => 'IMG_000'.($index + 1),
            'status' => $printed[$index] ? 'printed' : 'not_printed',
        ], photoIds($entry), array_keys($printed)),
    ];
}

function expectNothingSaved(): void
{
    expect(PrintEvent::query()->count())->toBe(0)
        ->and(Activity::query()->count())->toBe(0);
    Event::assertNotDispatched(PrintStatusChanged::class);
    Event::assertNotDispatched(ActivityRecorded::class);
}

describe('one entry', function () {
    it('is marked printed and set back, and every change counts', function (Role $role) {
        $user = printUser($role);
        $entry = printEntry([false]);
        $ids = photoIds($entry);

        foreach ([$ids, [], $ids] as $printed) {
            changePrint($entry, $printed, $user)
                ->assertRedirect(route('entries.waiting'))
                ->assertSessionHasNoErrors()
                ->assertInertiaFlashMissing('toast');
            expect(printedPhotos($entry))->toBe([$printed !== []]);
        }

        $events = PrintEvent::query()->orderBy('id')->get();
        expect($events->pluck('action')->all())->toBe([PrintAction::Printed, PrintAction::Unprinted, PrintAction::Printed])
            ->and($events->every(fn (PrintEvent $event) => $event->photo_number_id === $ids[0] && $event->user_id === $user->id))->toBeTrue()
            ->and($entry->refresh()->version)->toBe(4);
    })->with([Role::Staff, Role::StudioOwner, Role::SuperAdmin]);

    it('stays not printed while one of its photos is', function () {
        $entry = printEntry([false, false, false]);

        changePrint($entry, [photoIds($entry)[1]])
            ->assertInertiaFlash('toast', ['type' => 'success', 'message' => 'تم الحفظ — طُبع 1 من 3']);

        expect(printedPhotos($entry))->toBe([false, true, false])
            ->and(PrintEvent::query()->count())->toBe(1)
            ->and(Entry::query()->printed()->count())->toBe(0);
    });

    it('is printed when all its photos are, in one save', function () {
        $entry = printEntry([false, false, false]);

        changePrint($entry, photoIds($entry))->assertInertiaFlash('toast.message', 'تم الحفظ — طُبع 3 من 3');

        expect(PrintEvent::query()->orderBy('id')->pluck('photo_number_id')->all())->toBe(photoIds($entry))
            ->and(Entry::query()->printed()->sole()->id)->toBe($entry->id)
            ->and($entry->refresh()->version)->toBe(2);
        Event::assertDispatchedTimes(PrintStatusChanged::class, 1);
    });

    it('marks and sets back in one save, with a history row for each', function () {
        $user = printUser();
        $entry = printEntry([true, false, false]);
        $ids = photoIds($entry);

        changePrint($entry, [$ids[1], $ids[2]], $user)->assertSessionHasNoErrors();

        $activities = Activity::query()->orderBy('id')->get();
        expect(printedPhotos($entry))->toBe([false, true, true])
            ->and($entry->refresh()->version)->toBe(2)
            ->and($activities->pluck('event')->all())->toBe(['entry.printed', 'entry.set_not_printed'])
            ->and($activities->every(fn (Activity $activity) => $activity->subject?->is($entry) && $activity->causer?->is($user)))->toBeTrue()
            ->and($activities->map(fn (Activity $activity) => $activity->attribute_changes?->all())->all())->toEqual([
                ['old' => ['print_status' => 'not_printed'], 'attributes' => ['print_status' => 'printed', 'photo_numbers' => ['IMG_0002', 'IMG_0003']]],
                ['old' => ['print_status' => 'printed'], 'attributes' => ['print_status' => 'not_printed', 'photo_numbers' => ['IMG_0001']]],
            ]);
        Event::assertDispatchedTimes(ActivityRecorded::class, 1);
        Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->ids === $activities->modelKeys());
        Event::assertDispatchedTimes(PrintStatusChanged::class, 1);
        Event::assertDispatched(
            PrintStatusChanged::class,
            fn (PrintStatusChanged $event) => $event->broadcastAs() === 'print_status.changed'
                && $event->broadcastOn()->name === 'private-entries'
                && $event->broadcastWith() === ['ids' => [$entry->id]],
        );
    });

    it('sends the latest status back after a save and after a refusal', function () {
        $entry = printEntry([false, false]);

        changePrint($entry, [photoIds($entry)[0]])
            ->assertInertiaFlash('printStatus', ['saved' => true, 'latest' => latestStatus($entry, 'not_printed')]);
        expect($entry->refresh()->version)->toBe(2);

        changePrint($entry, photoIds($entry), version: 1)
            ->assertInertiaFlash('printStatus', ['saved' => false, 'latest' => latestStatus($entry, 'not_printed')]);
        expect(printedPhotos($entry))->toBe([true, false]);
    });

    it('sends no status when the change is refused for another reason', function () {
        $entry = printEntry([false], expected: 2);

        changePrint($entry, photoIds($entry))
            ->assertSessionHasErrors('print_status')
            ->assertInertiaFlashMissing('printStatus');
    });

    it('saves nothing when nothing differs', function () {
        $entry = printEntry([true, false]);

        changePrint($entry, [photoIds($entry)[0]])->assertSessionHasNoErrors();

        expect($entry->refresh()->version)->toBe(1);
        expectNothingSaved();
    });

    it('is refused with a warning when someone else changed it first', function () {
        $entry = printEntry([false]);
        changePrint($entry, photoIds($entry), version: 1);

        changePrint($entry, [], version: 1)
            ->assertRedirect(route('entries.waiting'))
            ->assertInertiaFlash('toast', ['type' => 'warning', 'message' => 'حد تاني غيّر بيانات العميل ده. الشاشة اتحدثت بآخر نسخة.']);

        expect(printedPhotos($entry))->toBe([true])
            ->and(PrintEvent::query()->count())->toBe(1)
            ->and($entry->refresh()->version)->toBe(2);
    });

    it('is refused when a photo number was added after the screen loaded', function () {
        PhotoNumberPrefix::factory()->create(['value' => 'IMG_', 'is_default' => true]);
        $entry = printEntry([true], expected: 3);
        $user = printUser();

        actingAs($user)->post(route('entries.photo-numbers.store', $entry), [
            'photo_numbers' => [['prefix' => 'IMG_', 'number' => '0002'], ['prefix' => 'IMG_', 'number' => '0003']],
        ])->assertSessionHasNoErrors();
        expect($entry->refresh()->version)->toBe(2);

        changePrint($entry, [], $user, version: 1)->assertInertiaFlash('toast.type', 'warning');
        expect(printedPhotos($entry))->toBe([true, false, false]);
    });

    it('cannot be marked while it misses a photo number', function () {
        $entry = printEntry([true, false], expected: 3);

        changePrint($entry, photoIds($entry))
            ->assertSessionHasErrors(['print_status' => 'العميل ده لسه ناقصه رقم صورة. ضيف باقي الأرقام الأول.']);

        expect(printedPhotos($entry))->toBe([true, false]);
        expectNothingSaved();
    });

    it('keeps its printed photos when it gets more photos, and they can be set back', function () {
        $entry = printEntry([true, true]);
        expect(Entry::query()->printed()->count())->toBe(1);

        $entry->update(['photos_expected' => 3]);
        expect(Entry::query()->printed()->count())->toBe(0);

        changePrint($entry, [photoIds($entry)[1]])
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('toast.message', 'تم الحفظ — طُبع 1 من 3');
        expect(printedPhotos($entry))->toBe([false, true]);
    });

    it('refuses a photo number of another entry', function () {
        $entry = printEntry([false]);
        $other = printEntry([false]);

        changePrint($entry, [...photoIds($entry), ...photoIds($other)])->assertUnprocessable();

        expect(printedPhotos($entry))->toBe([false])->and(printedPhotos($other))->toBe([false]);
        expectNothingSaved();
    });

    it('gives the status the screens show', function () {
        $entry = printEntry([true, false], expected: 3);

        $status = app(PrintStatusServiceContract::class)->change(new ChangePrintStatusData(
            entryId: $entry->id,
            version: 1,
            printed: [photoIds($entry)[0]],
            changedBy: printUser()->id,
        ));

        // Never who printed it or when (D2-33).
        expect($status->toArray())->toBe([
            'entryId' => $entry->id,
            'version' => 1,
            'status' => 'not_printed',
            'photosPrinted' => 1,
            'photosExpected' => 3,
            'photos' => [
                ['id' => photoIds($entry)[0], 'fullNumber' => 'IMG_0001', 'status' => 'printed'],
                ['id' => photoIds($entry)[1], 'fullNumber' => 'IMG_0002', 'status' => 'not_printed'],
            ],
        ]);
    });

    it('refuses a change without a version or without the list of photos', function () {
        $entry = printEntry([true]);

        actingAs(printUser())
            ->put(route('entries.print-status.update', $entry), [])
            ->assertSessionHasErrors(['version', 'printed']);
        expectNothingSaved();
    });
});

describe('several entries at once', function () {
    it('marks every photo not printed yet, and sets back the photos named', function () {
        $first = printEntry([false]);
        $second = printEntry([true, false, false]);
        $sent = fn (): array => [
            ['id' => $first->id, 'version' => $first->refresh()->version],
            ['id' => $second->id, 'version' => $second->refresh()->version],
        ];

        changePrints(PrintStatus::Printed, $sent())
            ->assertRedirect(route('entries.waiting'))
            ->assertInertiaFlash('printStatuses', [
                'changed' => [['id' => $first->id, 'version' => 2], ['id' => $second->id, 'version' => 2]],
                'skipped' => 0,
                'latest' => [],
            ]);
        expect(printedPhotos($first))->toBe([true])
            ->and(printedPhotos($second))->toBe([true, true, true])
            ->and(PrintEvent::query()->where('action', PrintAction::Printed)->count())->toBe(3)
            ->and(Activity::query()->where('event', 'entry.printed')->count())->toBe(2);

        [$firstSent, $secondSent] = $sent();
        changePrints(PrintStatus::NotPrinted, [
            [...$firstSent, 'photo_numbers' => photoIds($first)],
            // The photo printed before stays printed (D2-51).
            [...$secondSent, 'photo_numbers' => array_slice(photoIds($second), 1)],
        ])->assertInertiaFlash('printStatuses.skipped', 0);
        expect(printedPhotos($first))->toBe([false])
            ->and(printedPhotos($second))->toBe([true, false, false])
            ->and(PrintEvent::query()->where('action', PrintAction::Unprinted)->count())->toBe(3)
            ->and(Activity::query()->where('event', 'entry.set_not_printed')->count())->toBe(2);
    });

    it('skips stale, already printed and incomplete entries and saves the rest', function () {
        $good = printEntry([false]);
        $stale = printEntry([false]);
        $stale->increment('version');
        $printed = printEntry([true]);
        $incomplete = printEntry([false], expected: 2);

        changePrints(PrintStatus::Printed, array_map(
            fn (Entry $entry): array => ['id' => $entry->id, 'version' => 1],
            [$stale, $good, $printed, $incomplete],
        ))
            ->assertInertiaFlash('printStatuses.changed', [['id' => $good->id, 'version' => 2]])
            ->assertInertiaFlash('printStatuses.skipped', 3)
            // The latest status of each one skipped (D2-56 e).
            ->assertInertiaFlash('printStatuses.latest', [
                latestStatus($stale, 'not_printed'),
                latestStatus($printed, 'printed'),
                latestStatus($incomplete, 'not_printed'),
            ]);

        expect(printedPhotos($good))->toBe([true])
            ->and(printedPhotos($stale))->toBe([false])
            ->and(printedPhotos($incomplete))->toBe([false])
            ->and($printed->refresh()->version)->toBe(1)
            ->and(PrintEvent::query()->sole()->photo_number_id)->toBe(photoIds($good)[0])
            ->and(Activity::query()->sole()->subject_id)->toBe($good->id);
    });

    it('sends one live update per channel, with all the IDs', function () {
        $entries = [printEntry([false]), printEntry([false, false])];

        changePrints(PrintStatus::Printed, array_map(fn (Entry $entry): array => ['id' => $entry->id, 'version' => 1], $entries));

        Event::assertDispatchedTimes(PrintStatusChanged::class, 1);
        Event::assertDispatched(PrintStatusChanged::class, fn (PrintStatusChanged $event) => $event->ids === [$entries[0]->id, $entries[1]->id]);
        Event::assertDispatchedTimes(ActivityRecorded::class, 1);
        Event::assertDispatched(ActivityRecorded::class, fn (ActivityRecorded $event) => $event->ids === Activity::query()->orderBy('id')->pluck('id')->all());
    });

    it('sends nothing when every entry was skipped', function () {
        $entry = printEntry([true]);

        changePrints(PrintStatus::Printed, [['id' => $entry->id, 'version' => 1]])
            ->assertInertiaFlash('printStatuses', [
                'changed' => [],
                'skipped' => 1,
                'latest' => [latestStatus($entry, 'printed')],
            ]);
        expectNothingSaved();
    });

    it('saves all of them or none', function () {
        app()->instance(PrintEventRepositoryContract::class, new class implements PrintEventRepositoryContract
        {
            private int $calls = 0;

            public function createForPhotos(array $photoNumberIds, int $userId, PrintAction $action): void
            {
                if (++$this->calls === 2) {
                    throw new RuntimeException('The disk is full.');
                }
            }

            public function countPrintedByUser(?CarbonImmutable $from, CarbonImmutable $until): array
            {
                return [];
            }

            public function printed(?CarbonImmutable $from, CarbonImmutable $until, bool $newestFirst, int $limit): Collection
            {
                return new Collection;
            }
        });
        $entries = [printEntry([false]), printEntry([false])];

        changePrints(PrintStatus::Printed, array_map(fn (Entry $entry): array => ['id' => $entry->id, 'version' => 1], $entries))
            ->assertServerError();

        expect(printedPhotos($entries[0]))->toBe([false])
            ->and($entries[0]->refresh()->version)->toBe(1);
        expectNothingSaved();
    });

    it('refuses a photo number of another entry', function () {
        $entry = printEntry([true]);
        $other = printEntry([true]);

        changePrints(PrintStatus::NotPrinted, [['id' => $entry->id, 'version' => 1, 'photo_numbers' => photoIds($other)]])
            ->assertUnprocessable();

        expect(printedPhotos($other))->toBe([true]);
        expectNothingSaved();
    });

    it('needs the photos of each entry to set back', function () {
        $entry = printEntry([true]);

        changePrints(PrintStatus::NotPrinted, [['id' => $entry->id, 'version' => 1]])
            ->assertSessionHasErrors('entries.0.photo_numbers');
        expectNothingSaved();
    });
});

describe('access', function () {
    it('refuses the "عميل" account', function () {
        $entry = printEntry([false]);
        $client = printUser(Role::Client);

        changePrint($entry, photoIds($entry), $client)->assertRedirect(route('entries.create'));
        changePrints(PrintStatus::Printed, [['id' => $entry->id, 'version' => 1]], $client)->assertRedirect(route('entries.create'));

        expect(printedPhotos($entry))->toBe([false]);
        expectNothingSaved();
    });

    it('refuses a user without the permission', function () {
        $entry = printEntry([false]);

        changePrint($entry, photoIds($entry), User::factory()->create())->assertForbidden();
        changePrints(PrintStatus::Printed, [['id' => $entry->id, 'version' => 1]], User::factory()->create())->assertForbidden();
        expectNothingSaved();
    });

    it('sends a guest to the login screen', function () {
        put(route('entries.print-status.update', printEntry([false])))->assertRedirect(route('login'));
    });
});

it('puts the history rows in their groups', function (bool $printed, string $group) {
    $entry = printEntry([$printed]);
    changePrint($entry, $printed ? [] : photoIds($entry));

    actingAs(printUser(Role::SuperAdmin))
        ->get(route('activity.index', ['group' => $group]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('activities.rows', 1)
            ->where('activities.rows.0.group', $group)
            ->where('activities.rows.0.changes.0.field', 'print_status')
            ->where('activities.rows.0.changes.1.new', '["IMG_0001"]'));
})->with([
    'marked' => [false, 'marked_printed'],
    'set back' => [true, 'set_not_printed'],
]);
