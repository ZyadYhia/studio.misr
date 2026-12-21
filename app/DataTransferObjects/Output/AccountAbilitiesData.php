<?php

namespace App\DataTransferObjects\Output;

use App\Enums\Role;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * What the logged-in user may do on the accounts screen, so the page shows
 * only those buttons (PRD 03 D3-11, D3-14, D3-31, D3-35, D3-47, D3-49). The
 * server checks every action again (architecture.md §5).
 */
#[TypeScript]
class AccountAbilitiesData extends Data
{
    /**
     * @param  list<Role>  $creatableRoles  The roles a new account may get.
     * @param  bool  $manageOwnerAccounts  Reset, disable and re-enable studio owner accounts.
     * @param  bool  $manageOtherAccounts  Reset, disable and re-enable staff, "عميل" and later-role accounts.
     * @param  bool  $changeRoles  Change an account's role and give a role created later (D3-39, D3-55).
     */
    public function __construct(
        public array $creatableRoles,
        public bool $manageOwnerAccounts,
        public bool $manageOtherAccounts,
        public bool $changeRoles,
    ) {}
}
