<?php

namespace Database\Seeders;

use App\Models\PhotoNumberPrefix;
use Illuminate\Database\Seeder;

/**
 * The first photo number prefix, «IMG_», marked as the default, so at least
 * one prefix exists from the first day (PRD 02 D2-39, D2-48). Created only
 * when there are no prefixes, so seeding again never brings back a prefix the
 * owner removed or renamed. Not a user action, so it isn't logged (TDR-011).
 */
class FirstPrefixSeeder extends Seeder
{
    public const string VALUE = 'IMG_';

    public function run(): void
    {
        if (PhotoNumberPrefix::query()->exists()) {
            return;
        }

        PhotoNumberPrefix::query()->create(['value' => self::VALUE, 'is_default' => true]);
    }
}
