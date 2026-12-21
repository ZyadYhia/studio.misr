<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\ActivityFilterData;
use App\DataTransferObjects\Output\ActivityEntryData;
use App\DataTransferObjects\Output\ActivityPageData;
use App\DataTransferObjects\Output\ActivityUserData;

/**
 * Reads the activity history for its screen (PRD 03 D3-23, D3-24, D3-36,
 * D3-51 – D3-53). Read only: nothing here changes or removes a row (TDR-010).
 */
interface ActivityHistoryServiceContract
{
    /**
     * One page of 50 rows, filtered and sorted.
     */
    public function page(ActivityFilterData $filters): ActivityPageData;

    /**
     * The accounts in the "user" filter, by name.
     *
     * @return list<ActivityUserData>
     */
    public function users(bool $withSuperAdmins): array;

    /**
     * The entry the history is filtered to, for its chip.
     */
    public function entry(int $entryId): ?ActivityEntryData;
}
