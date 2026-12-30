<?php

namespace App\DataTransferObjects\Input;

use App\Enums\PrintReportPeriod;
use App\Enums\SortOrder;
use Carbon\CarbonImmutable;
use Spatie\LaravelData\Data;

/**
 * What the printing report counts (PRD 00 D16, PRD 02 D2-45, D2-58).
 */
class PrintReportFilterData extends Data
{
    /**
     * @param  CarbonImmutable|null  $day  Start of the chosen Cairo day; set for a day only.
     * @param  CarbonImmutable|null  $from  Start of the first Cairo day of a range.
     * @param  CarbonImmutable|null  $to  Start of the last Cairo day of a range.
     * @param  SortOrder  $sort  The order of the customer names, by when the entry was entered.
     * @param  int  $page  How many times 50 names are shown.
     * @param  CarbonImmutable  $today  Start of today in Cairo.
     */
    public function __construct(
        public PrintReportPeriod $period,
        public ?CarbonImmutable $day,
        public ?CarbonImmutable $from,
        public ?CarbonImmutable $to,
        public SortOrder $sort,
        public int $page,
        public CarbonImmutable $today,
    ) {}
}
