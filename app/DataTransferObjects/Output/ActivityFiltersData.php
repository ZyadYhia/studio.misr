<?php

namespace App\DataTransferObjects\Output;

use App\Enums\ActivityFilterError;
use App\Enums\ActivityGroup;
use App\Enums\SortOrder;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The filters and sort the history page was opened with, so the page shows
 * them and keeps them while paging (PRD 03 D3-36, PRD 02 D2-45).
 */
#[TypeScript]
class ActivityFiltersData extends Data
{
    /**
     * @param  string|null  $user  An account id, `system`, or null for everyone.
     * @param  string|null  $from  YYYY-MM-DD (Cairo day).
     * @param  string|null  $to  YYYY-MM-DD (Cairo day).
     * @param  ActivityFilterError|null  $error  What was left out of the search, if anything (PRD 03 D3-54).
     */
    public function __construct(
        public ?string $user,
        public ?ActivityGroup $group,
        public ?string $from,
        public ?string $to,
        public ?string $photoNumber,
        public ?int $entry,
        public SortOrder $sort,
        public ?ActivityFilterError $error,
    ) {}
}
