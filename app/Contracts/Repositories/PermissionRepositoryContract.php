<?php

namespace App\Contracts\Repositories;

use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;

/**
 * The permissions seeded from PRD 03's table (TDR-010). The roles screen
 * only combines them; it never creates one (D3-37).
 */
interface PermissionRepositoryContract
{
    /**
     * The stored permissions with these names, in name order.
     *
     * @param  list<string>  $names
     * @return Collection<int, Permission>
     */
    public function findByNames(array $names): Collection;
}
