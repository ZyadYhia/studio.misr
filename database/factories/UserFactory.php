<?php

namespace Database\Factories;

use App\Enums\Locale;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The hashed PIN and password, computed once per test run.
     */
    protected static ?string $pin = null;

    protected static ?string $password = null;

    /**
     * Define the model's default state: a staff-like account that logs in
     * with the PIN `1234`.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'username' => fake()->unique()->userName(),
            'pin' => static::$pin ??= Hash::make('1234'),
            'password' => null,
            'locale' => Locale::Arabic,
            'theme' => null,
            'is_active' => true,
            'failed_login_attempts' => 0,
            'locked_until' => null,
        ];
    }

    /**
     * An account that logs in with the password `password` instead of a PIN
     * (owner / super admin). An account has only one login method (TDR-009).
     */
    public function withPassword(): static
    {
        return $this->state(fn (array $attributes) => [
            'pin' => null,
            'password' => static::$password ??= Hash::make('password'),
        ]);
    }

    /**
     * A disabled account.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }
}
