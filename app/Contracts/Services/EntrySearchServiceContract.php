<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\SearchFilterData;
use App\DataTransferObjects\Output\SearchResultsData;

/**
 * Finding entries (PRD 02 D2-5, D2-17, D2-21, D2-25, D2-27, D2-57). Read only.
 */
interface EntrySearchServiceContract
{
    /**
     * The entries that match every filter, 50 for each page asked for: today's
     * only, unless a date is chosen, a name or a mobile is typed, or older
     * results are shown.
     */
    public function search(SearchFilterData $filters): SearchResultsData;
}
