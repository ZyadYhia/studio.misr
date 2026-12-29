<?php

namespace App\DataTransferObjects\Output;

use App\Enums\SortOrder;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The day and sort the "ready for printing" list was opened with (PRD 02
 * D2-18, D2-45, D2-56). Days are Cairo days, YYYY-MM-DD.
 */
#[TypeScript]
class ReadyFiltersData extends Data
{
    public function __construct(
        public string $day,
        public string $today,
        public string $yesterday,
        public SortOrder $sort,
    ) {}
}
