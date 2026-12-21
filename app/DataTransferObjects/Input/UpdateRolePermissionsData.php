<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A role's new permissions, already validated: only the assignable
 * permissions of PRD 03 D3-55 (D3-38).
 */
class UpdateRolePermissionsData extends Data
{
    /**
     * @param  list<string>  $permissions  Permission names (`App\Enums\Permission` values).
     */
    public function __construct(
        public int $roleId,
        public array $permissions,
    ) {}
}
