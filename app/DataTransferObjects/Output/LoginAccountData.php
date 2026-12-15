<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;

/**
 * An account as the server reset command sees it: whether it may use a
 * password (studio owner, super admin) or only a PIN (PRD 03 D3-18, TDR-009).
 */
class LoginAccountData extends Data
{
    public function __construct(
        public string $username,
        public string $name,
        public bool $canUsePassword,
    ) {}
}
