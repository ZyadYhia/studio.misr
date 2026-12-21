<?php

namespace App\DataTransferObjects\Input;

use App\Enums\LoginMethod;
use App\Enums\Role;
use Spatie\LaravelData\Data;

/**
 * A new staff, studio owner or "عميل" account (PRD 03 D3-11, D3-14, D3-35).
 * The username is already lowercase; the secret is hashed by the model.
 */
class CreateAccountData extends Data
{
    public function __construct(
        public string $name,
        public string $username,
        public Role $role,
        public LoginMethod $method,
        public string $secret,
    ) {}
}
