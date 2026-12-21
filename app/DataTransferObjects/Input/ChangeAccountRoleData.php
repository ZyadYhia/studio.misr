<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * An account and the role it gets, already validated: staff, studio owner or
 * a role created later (PRD 03 D3-39, D3-55).
 */
class ChangeAccountRoleData extends Data
{
    /**
     * @param  string  $role  The role's stored name (a built-in role's key or a later role's name).
     */
    public function __construct(
        public int $accountId,
        public string $role,
    ) {}
}
