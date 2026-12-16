<?php

namespace App\Repositories;

use App\Contracts\Repositories\SystemStatusRepositoryContract;
use App\Models\SystemStatus;

class SystemStatusRepository implements SystemStatusRepositoryContract
{
    public function find(string $key): ?SystemStatus
    {
        return SystemStatus::query()->where('key', $key)->first();
    }

    public function put(string $key, array $value): SystemStatus
    {
        return SystemStatus::query()->updateOrCreate(['key' => $key], ['value' => $value]);
    }
}
