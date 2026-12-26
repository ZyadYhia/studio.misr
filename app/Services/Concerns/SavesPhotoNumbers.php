<?php

namespace App\Services\Concerns;

use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\NewPhotoNumberData;
use App\Models\Entry;

/**
 * Saves the photo numbers typed for an entry, from the customer form or the
 * waiting list, with a history row for each and one history event for all of
 * them (PRD 02 D2-24, PRD 03 D3-24, TDR-018). Called inside the service's
 * transaction.
 *
 * @property-read PhotoNumberRepositoryContract $photoNumbers
 * @property-read ActivityLogServiceContract $activities
 */
trait SavesPhotoNumbers
{
    /**
     * @param  list<NewPhotoNumberData>  $photoNumbers
     */
    private function savePhotoNumbers(Entry $entry, array $photoNumbers, int $assignedBy): void
    {
        $this->activities->recordMany(array_map(
            fn (NewPhotoNumberData $typed): ActivityData => new ActivityData(
                action: 'photo_number.added',
                subject: $entry,
                new: ['full_number' => $this->photoNumbers->create($entry, $typed->prefix, $typed->number, $assignedBy)->full_number],
            ),
            $photoNumbers,
        ));
    }
}
