<?php

namespace App\Contracts\Repositories;

use App\Models\SystemStatus;

/**
 * Reads and writes the `system_status` key/value rows (schema.md).
 */
interface SystemStatusRepositoryContract
{
    public function find(string $key): ?SystemStatus;

    /**
     * Creates the row for the key, or replaces its value.
     *
     * @param  array<string, mixed>  $value
     */
    public function put(string $key, array $value): SystemStatus;
}
