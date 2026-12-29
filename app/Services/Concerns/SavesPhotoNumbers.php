<?php

namespace App\Services\Concerns;

use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\NewPhotoNumberData;
use App\Models\Entry;

/**
 * Saves the photo numbers typed for an entry, from the customer form, the
 * waiting list or the edit screen, and returns a history row for each. The
 * caller records them together, so there is one history event for all of them
 * (PRD 02 D2-24, PRD 03 D3-24, TDR-018). Called inside the service's
 * transaction.
 *
 * @property-read PhotoNumberRepositoryContract $photoNumbers
 */
trait SavesPhotoNumbers
{
    /**
     * @param  list<NewPhotoNumberData>  $photoNumbers
     * @return list<ActivityData>
     */
    private function savePhotoNumbers(Entry $entry, array $photoNumbers, int $assignedBy): array
    {
        return array_map(
            fn (NewPhotoNumberData $typed): ActivityData => new ActivityData(
                action: 'photo_number.added',
                subject: $entry,
                new: ['full_number' => $this->photoNumbers->create($entry, $typed->prefix, $typed->number, $assignedBy)->full_number],
            ),
            $photoNumbers,
        );
    }
}
