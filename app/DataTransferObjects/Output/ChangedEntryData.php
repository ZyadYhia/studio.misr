<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An entry that was changed, with its new version (PRD 02 D2-37, D2-51).
 */
#[TypeScript]
class ChangedEntryData extends Data
{
    public function __construct(
        public int $id,
        public int $version,
    ) {}
}
