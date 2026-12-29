<?php

namespace App\DataTransferObjects\Input;

use App\Enums\SortOrder;
use Carbon\CarbonImmutable;
use Spatie\LaravelData\Data;

/**
 * The day and order of the "ready for printing" list (PRD 02 D2-18, D2-45).
 */
class ReadyFilterData extends Data
{
    /**
     * @param  CarbonImmutable  $day  Start of the chosen Cairo day, never after today.
     * @param  CarbonImmutable  $today  Start of today in Cairo.
     */
    public function __construct(
        public CarbonImmutable $day,
        public CarbonImmutable $today,
        public SortOrder $sort,
    ) {}
}
