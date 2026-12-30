<?php

namespace App\DataTransferObjects\Output;

use App\Enums\ActivityFilterError;
use App\Enums\PrintReportPeriod;
use App\Enums\SortOrder;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The printing report's choices as the page shows them (PRD 02 D2-58).
 */
#[TypeScript]
class PrintReportFiltersData extends Data
{
    /**
     * @param  string|null  $day  YYYY-MM-DD (Cairo day).
     * @param  string|null  $from  YYYY-MM-DD (Cairo day).
     * @param  string|null  $to  YYYY-MM-DD (Cairo day).
     * @param  string  $today  YYYY-MM-DD (Cairo day): no later day can be chosen.
     * @param  ActivityFilterError|null  $error  What was left out of the report, if anything (PRD 03 D3-54).
     */
    public function __construct(
        public PrintReportPeriod $period,
        public ?string $day,
        public ?string $from,
        public ?string $to,
        public SortOrder $sort,
        public int $page,
        public string $today,
        public ?ActivityFilterError $error,
    ) {}
}
