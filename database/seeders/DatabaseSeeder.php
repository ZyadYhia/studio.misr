<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // A local test account (password: `password`). The real first
        // super admin and "عميل" accounts come from .env in T-006.
        User::factory()->withPassword()->create([
            'name' => 'Test User',
            'username' => 'test',
        ]);
    }
}
