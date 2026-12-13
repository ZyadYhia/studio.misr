<?php

use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\Enums\Role;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\Request;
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
