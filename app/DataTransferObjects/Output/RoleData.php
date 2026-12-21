<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One role on the roles screen (PRD 03 D3-37 – D3-40, T-017).
 */
#[TypeScript]
class RoleData extends Data
{
    /**
     * @param  string  $name  A built-in role's key (`App\Enums\Role`), which the
     *                        page translates, or a later role's saved name.
     * @param  bool  $builtIn  Built-in roles can't be renamed or removed (D3-40).
     * @param  bool  $fixed  The super admin and "عميل" roles: their permissions can't be changed (D3-38).
     * @param  int  $accountsCount  Accounts with this role, active or disabled.
     * @param  list<string>  $permissions  Permission names (`App\Enums\Permission` values).
     */
    public function __construct(
        public int $id,
        public string $name,
        public bool $builtIn,
        public bool $fixed,
        public int $accountsCount,
        public array $permissions,
    ) {}
}
