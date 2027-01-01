<?php

namespace App\DataTransferObjects\Input;

use App\Enums\ActivityGroup;
use App\Enums\SortOrder;
use Carbon\CarbonImmutable;
use Spatie\LaravelData\Data;

/**
 * The activity history's filters, sort and page (PRD 03 D3-36, D3-51,
 * D3-52; PRD 02 D2-45). Already validated by the Form Request.
 */
class ActivityFilterData extends Data
{
    /**
     * @param  int|null  $userId  Only rows done by this account.
     * @param  bool  $systemOnly  Only rows with no user («النظام»).
     * @param  CarbonImmutable|null  $from  First Cairo day (date only).
     * @param  CarbonImmutable|null  $to  Last Cairo day (date only).
     * @param  string|null  $photoNumber  Rows whose entry has a photo number containing this.
     * @param  int|null  $entryId  Only one entry's rows (the per-entry link).
     * @param  bool  $seesMobile  Whether the viewer has "See customer mobile" (D3-61).
     */
    public function __construct(
        public ?int $userId = null,
        public bool $systemOnly = false,
        public ?ActivityGroup $group = null,
        public ?CarbonImmutable $from = null,
        public ?CarbonImmutable $to = null,
        public ?string $photoNumber = null,
        public ?int $entryId = null,
        public SortOrder $sort = SortOrder::NewestFirst,
        public int $page = 1,
        public bool $seesMobile = false,
    ) {}
}
