<?php

use App\Models\PhotoNumberPrefix;
use Database\Seeders\FirstPrefixSeeder;
use Spatie\Activitylog\Models\Activity;

use function Pest\Laravel\seed;

/*
 * The first prefix, «IMG_» as the default (PRD 02 D2-39, D2-48).
 */

it('creates IMG_ as the default when there are no prefixes, without logging it', function () {
    seed(FirstPrefixSeeder::class);

    $prefix = PhotoNumberPrefix::query()->sole();
    expect($prefix->value)->toBe('IMG_')
        ->and($prefix->is_default)->toBeTrue()
        ->and(Activity::query()->count())->toBe(0);
});

it('never brings back a prefix the owner removed or renamed', function () {
    PhotoNumberPrefix::factory()->create(['value' => 'DSC_']);

    seed(FirstPrefixSeeder::class);

    expect(PhotoNumberPrefix::query()->pluck('value')->all())->toBe(['DSC_']);
});
