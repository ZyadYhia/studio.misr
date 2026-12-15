<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One name in the login dropdown (PRD 03 D3-16, D3-20).
 */
#[TypeScript]
class LoginUserData extends Data
{
    public function __construct(
        public string $username,
        public string $name,
    ) {}
}
