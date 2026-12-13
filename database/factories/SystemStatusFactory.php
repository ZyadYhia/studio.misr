<?php

namespace Database\Factories;

use App\Models\SystemStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SystemStatus>
 */
class SystemStatusFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'key' => fake()->unique()->slug(2),
            'value' => ['status' => 'ok'],
        ];
    }
}
