<?php

namespace App\DataTransferObjects\Input;

use App\Enums\LoginMethod;
use Spatie\LaravelData\Data;

/**
 * A new staff, studio owner, "عميل" or later-role account (PRD 03 D3-11,
 * D3-14, D3-35, D3-39). The username is already lowercase; the secret is
 * hashed by the model.
 */
class CreateAccountData extends Data
{
    /**
     * @param  string  $role  The role's stored name: a built-in role's key
     *                        (`App\Enums\Role`) or a later role's name.
     */
    public function __construct(
        public string $name,
        public string $username,
        public string $role,
        public LoginMethod $method,
        public string $secret,
    ) {}
}
