<?php

namespace App\Services\Concerns;

use App\DataTransferObjects\Output\PhotoPrintStatusData;
use App\DataTransferObjects\Output\PrintStatusData;
use App\Enums\PrintStatus;
use App\Models\Entry;
use App\Models\PhotoNumber;

/**
 * An entry's print status for the screens, worked out from its photo numbers
 * (PRD 02 D2-53; schema.md: never stored on the entry). The entry's photo
 * numbers should be loaded.
 */
trait ShowsPrintStatus
{
    private function printStatus(Entry $entry): PrintStatusData
    {
        $photos = $entry->photoNumbers->sortBy('id');
        $printed = $photos->where('print_status', PrintStatus::Printed)->count();

        return new PrintStatusData(
            entryId: $entry->id,
            version: $entry->version,
            status: $printed >= $entry->photos_expected && $printed === $photos->count() ? PrintStatus::Printed : PrintStatus::NotPrinted,
            photosPrinted: $printed,
            photosExpected: $entry->photos_expected,
            photos: array_values($photos
                ->map(fn (PhotoNumber $photo): PhotoPrintStatusData => new PhotoPrintStatusData($photo->id, $photo->full_number, $photo->print_status))
                ->all()),
        );
    }
}
