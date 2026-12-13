<?php

namespace Database\Factories;

use App\Enums\PrintStatus;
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
            'print_status' => PrintStatus::NotPrinted,
            'created_by' => User::factory(),
            'version' => 1,
        ];
    }

    /**
     * An entry whose photos have been printed.
     */
    public function printed(): static
    {
        return $this->state(fn (array $attributes) => [
            'print_status' => PrintStatus::Printed,
        ]);
    }
}
