<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An account in the history's "user" filter (PRD 03 D3-52).
 */
#[TypeScript]
class ActivityUserData extends Data
{
    public function __construct(
        public int $id,
        public string $name,
    ) {}
}
