<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * What changing several entries at once did (PRD 02 D2-51).
 */
#[TypeScript]
class PrintStatusesChangedData extends Data
{
    /**
     * @param  list<ChangedEntryData>  $changed
     * @param  int  $skipped  How many entries were left as they are.
     */
    public function __construct(
        public array $changed,
        public int $skipped,
    ) {}
}
