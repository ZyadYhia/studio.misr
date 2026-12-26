<?php

namespace Database\Factories;

use App\Enums\PrintStatus;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PhotoNumber>
 */
class PhotoNumberFactory extends Factory
{
    /**
     * Define the model's default state. `full_number` is always `prefix` + `number`.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $prefix = 'IMG_';
        $number = fake()->numerify('####');

        return [
            'entry_id' => Entry::factory(),
            'prefix' => $prefix,
            'number' => $number,
            'full_number' => $prefix.$number,
            'assigned_by' => User::factory(),
            'print_status' => PrintStatus::NotPrinted,
        ];
    }

    /**
     * A photo that has been printed.
     */
    public function printed(): static
    {
        return $this->state(fn (array $attributes) => [
            'print_status' => PrintStatus::Printed,
        ]);
    }
}
