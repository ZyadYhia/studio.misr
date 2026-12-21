<?php

namespace App\Repositories;

use App\Contracts\Repositories\PermissionRepositoryContract;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;

class PermissionRepository implements PermissionRepositoryContract
{
    public function findByNames(array $names): Collection
    {
        return Permission::query()
            ->whereIn('name', $names)
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->get()
            ->toBase();
    }
}
