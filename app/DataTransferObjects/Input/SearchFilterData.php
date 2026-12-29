<?php

namespace App\DataTransferObjects\Input;

use App\Enums\SearchPeriod;
use App\Enums\SearchStatus;
use App\Enums\SortOrder;
use Carbon\CarbonImmutable;
use Spatie\LaravelData\Data;

/**
 * What the search looks for (PRD 02 D2-5, D2-11, D2-27, D2-28, D2-45 – D2-47,
 * D2-57).
 */
class SearchFilterData extends Data
{
    /**
     * @param  string|null  $photoNumber  As typed: digits, a number with its prefix, or a file name.
     * @param  SearchPeriod|null  $period  A quick pick; the two days are empty then.
     * @param  CarbonImmutable|null  $from  Start of the first Cairo day.
     * @param  CarbonImmutable|null  $to  Start of the last Cairo day.
     * @param  bool  $older  «عرض الأقدم»: every day, while no date is chosen.
     * @param  int  $page  How many times 50 results are shown.
     * @param  bool  $withMobile  Whether the results carry the customer's mobile.
     * @param  CarbonImmutable  $today  Start of today in Cairo.
     */
    public function __construct(
        public ?string $photoNumber,
        public ?string $name,
        public ?string $mobile,
        public ?SearchStatus $status,
        public ?SearchPeriod $period,
        public ?CarbonImmutable $from,
        public ?CarbonImmutable $to,
        public bool $older,
        public SortOrder $sort,
        public int $page,
        public bool $withMobile,
        public EntryEditorData $viewer,
        public CarbonImmutable $today,
    ) {}
}
