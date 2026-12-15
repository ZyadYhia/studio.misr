<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * What the user typed on the login screen: the username (picked from the
 * dropdown or typed) and the PIN or password (PRD 03 D3-16, TDR-009).
 */
class LoginData extends Data
{
    public function __construct(
        public string $username,
        public string $secret,
    ) {}
}
