<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A role created later and its new name, already validated (PRD 03 D3-40,
 * D3-57).
 */
class RenameRoleData extends Data
{
    public function __construct(
        public int $roleId,
        public string $name,
    ) {}
}
