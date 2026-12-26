<?php

namespace App\DataTransferObjects\Output;

use App\Enums\SortOrder;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The search and sort the waiting list was opened with (PRD 02 D2-2, D2-45).
 */
#[TypeScript]
class WaitingFiltersData extends Data
{
    public function __construct(
        public ?string $search,
        public SortOrder $sort,
    ) {}
}
