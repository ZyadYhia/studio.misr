<?php

namespace App\DataTransferObjects\Output;

use App\Enums\LoginMethod;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One row of the accounts screen (PRD 03, T-008). Never carries the PIN or
 * the password.
 */
#[TypeScript]
class AccountData extends Data
{
    /**
     * @param  string|null  $role  A built-in role's key (`App\Enums\Role`),
     *                             which the page translates, or the saved name
     *                             of a role created later (PRD 03 D3-46).
     * @param  bool  $isLocked  Locked for 3 minutes after 5 wrong tries (TDR-009).
     */
    public function __construct(
        public int $id,
        public string $name,
        public string $username,
        public ?string $role,
        public LoginMethod $loginMethod,
        public bool $isActive,
        public bool $isLocked,
    ) {}
}
