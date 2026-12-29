<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The results shown so far and how many there are in all (PRD 02 D2-57 d).
 */
#[TypeScript]
class SearchResultsData extends Data
{
    /**
     * @param  list<SearchResultData>  $entries
     */
    public function __construct(
        public array $entries,
        public int $total,
    ) {}
}
