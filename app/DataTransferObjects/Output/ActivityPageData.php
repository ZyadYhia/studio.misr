<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Attributes\DataCollectionOf;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One page of the activity history: 50 rows, with next / previous (PRD 03
 * D3-36).
 */
#[TypeScript]
class ActivityPageData extends Data
{
    /**
     * @param  list<ActivityRowData>  $rows
     * @param  int  $from  Number of the first row shown (0 when none).
     * @param  int  $to  Number of the last row shown (0 when none).
     */
    public function __construct(
        #[DataCollectionOf(ActivityRowData::class)]
        public array $rows,
        public int $page,
        public int $from,
        public int $to,
        public int $total,
        public bool $hasPrevious,
        public bool $hasNext,
    ) {}
}
