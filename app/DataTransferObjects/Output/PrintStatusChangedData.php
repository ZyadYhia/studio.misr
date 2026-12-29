<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * What changing one entry's print status did (architecture.md §4 "Print
 * status URLs"; PRD 02 D2-52, D2-56).
 */
#[TypeScript]
class PrintStatusChangedData extends Data
{
    /**
     * @param  bool  $saved  False when it was refused because someone else changed the entry first.
     * @param  PrintStatusData  $latest  The entry as it is now.
     */
    public function __construct(
        public bool $saved,
        public PrintStatusData $latest,
    ) {}
}
