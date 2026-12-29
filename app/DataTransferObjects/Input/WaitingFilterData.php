<?php

namespace App\DataTransferObjects\Input;

use App\Enums\SortOrder;
use Spatie\LaravelData\Data;

/**
 * What the waiting list is narrowed and ordered by (PRD 02 D2-2, D2-45).
 */
class WaitingFilterData extends Data
{
    /**
     * @param  string|null  $search  Part of a name or a mobile.
     */
    public function __construct(
        public ?string $search,
        public SortOrder $sort,
        public EntryEditorData $viewer,
    ) {}
}
