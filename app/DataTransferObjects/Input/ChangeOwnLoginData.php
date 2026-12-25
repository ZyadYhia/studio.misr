<?php

namespace App\DataTransferObjects\Input;

use App\Enums\LoginMethod;
use Spatie\LaravelData\Data;

/**
 * The logged-in user's chosen login method and its new PIN or password
 * (PRD 03 D3-30, D3-60).
 */
class ChangeOwnLoginData extends Data
{
    public function __construct(
        public LoginMethod $method,
        public string $secret,
    ) {}
}
