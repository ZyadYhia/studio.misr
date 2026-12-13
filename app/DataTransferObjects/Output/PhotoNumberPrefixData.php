<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * A photo number prefix as the frontend sees it.
 */
#[TypeScript]
class PhotoNumberPrefixData extends Data
{
    public function __construct(
        public int $id,
        public string $value,
        public bool $isDefault,
    ) {}
}
