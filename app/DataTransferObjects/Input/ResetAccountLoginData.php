<?php

namespace App\DataTransferObjects\Input;

use App\Enums\LoginMethod;
use Spatie\LaravelData\Data;

/**
 * A new PIN or password for an account, set from the accounts screen
 * (PRD 03 D3-26, D3-28, D3-32, D3-48).
 */
class ResetAccountLoginData extends Data
{
    public function __construct(
        public int $accountId,
        public LoginMethod $method,
        public string $secret,
    ) {}
}
