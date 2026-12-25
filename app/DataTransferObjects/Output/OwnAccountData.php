<?php

namespace App\DataTransferObjects\Output;

use App\Enums\LoginMethod;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The logged-in user's own account on "My account settings" (PRD 03 D3-60).
 */
#[TypeScript]
class OwnAccountData extends Data
{
    /**
     * @param  LoginMethod  $loginMethod  How the account logs in now.
     * @param  bool  $canUsePassword  Super admin and studio owner only (D3-18, TDR-009).
     */
    public function __construct(
        public string $name,
        public string $username,
        public LoginMethod $loginMethod,
        public bool $canUsePassword,
    ) {}
}
