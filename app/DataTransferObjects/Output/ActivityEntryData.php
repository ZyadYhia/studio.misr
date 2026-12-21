<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The entry the history is filtered to, for the «سجل عميل واحد» chip (PRD 03
 * D3-36).
 */
#[TypeScript]
class ActivityEntryData extends Data
{
    /**
     * @param  list<string>  $photoNumbers
     */
    public function __construct(
        public int $id,
        public string $name,
        public array $photoNumbers,
    ) {}
}
