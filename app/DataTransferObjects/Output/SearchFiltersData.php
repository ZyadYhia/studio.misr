<?php

namespace App\DataTransferObjects\Output;

use App\Enums\ActivityFilterError;
use App\Enums\SearchPeriod;
use App\Enums\SearchStatus;
use App\Enums\SortOrder;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The search as the page shows it (PRD 02 D2-5, D2-45 – D2-47, D2-57).
 */
#[TypeScript]
class SearchFiltersData extends Data
{
    /**
     * @param  string|null  $from  YYYY-MM-DD (Cairo day).
     * @param  string|null  $to  YYYY-MM-DD (Cairo day).
     * @param  string  $today  YYYY-MM-DD (Cairo day): no later day can be chosen.
     * @param  ActivityFilterError|null  $error  What was left out of the search, if anything (PRD 03 D3-54).
     */
    public function __construct(
        public ?string $photoNumber,
        public ?string $name,
        public ?string $mobile,
        public ?SearchStatus $status,
        public ?SearchPeriod $period,
        public ?string $from,
        public ?string $to,
        public bool $older,
        public SortOrder $sort,
        public int $page,
        public string $today,
        public ?ActivityFilterError $error,
    ) {}
}
