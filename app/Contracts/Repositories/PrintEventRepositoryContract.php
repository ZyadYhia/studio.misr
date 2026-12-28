<?php

namespace App\Contracts\Repositories;

use App\Enums\PrintAction;

/**
 * Storage for print events (schema.md `print_events`): one row per photo
 * changed, only ever added (PRD 02 D2-33, D2-34).
 */
interface PrintEventRepositoryContract
{
    /**
     * @param  list<int>  $photoNumberIds
     */
    public function createForPhotos(array $photoNumberIds, int $userId, PrintAction $action): void;
}
