<?php

namespace Database\Factories;

use App\Models\Entry;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Entry>
 */
class EntryFactory extends Factory
{
    /**
     * Egyptian mobile prefixes accepted by the form (PRD 01 D1-13).
     */
    private const MOBILE_PREFIXES = ['010', '011', '012', '015'];

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'mobile' => self::MOBILE_PREFIXES[array_rand(self::MOBILE_PREFIXES)].fake()->numerify('########'),
            'name' => fake('ar_SA')->name(),
            'extra_1' => null,
            'extra_2' => null,
            'photos_expected' => 1,
            'created_by' => User::factory(),
            'version' => 1,
        ];
    }
}
