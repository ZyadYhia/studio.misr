<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A new role's name, already validated (PRD 03 D3-37, D3-57). It starts with
 * no permissions (D3-58).
 */
class CreateRoleData extends Data
{
    public function __construct(
        public string $name,
    ) {}
}
