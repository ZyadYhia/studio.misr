<?php

namespace Database\Factories;

use App\Enums\PrintAction;
use App\Models\PhotoNumber;
use App\Models\PrintEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PrintEvent>
 */
class PrintEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'photo_number_id' => PhotoNumber::factory(),
            'user_id' => User::factory(),
            'action' => PrintAction::Printed,
        ];
    }

    /**
     * A "not printed" action.
     */
    public function unprinted(): static
    {
        return $this->state(fn (array $attributes) => [
            'action' => PrintAction::Unprinted,
        ]);
    }
}
