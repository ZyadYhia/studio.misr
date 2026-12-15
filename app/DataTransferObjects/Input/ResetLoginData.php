<?php

namespace App\DataTransferObjects\Input;

use App\Enums\LoginMethod;
use Spatie\LaravelData\Data;

/**
 * A new PIN or password set on the server with `user:reset-login`
 * (PRD 03 D3-28, TDR-009).
 */
class ResetLoginData extends Data
{
    public function __construct(
        public string $username,
        public LoginMethod $method,
        public string $secret,
    ) {}
}
