<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * Photo numbers typed for a waiting entry, one or several together
 * (PRD 02 D2-1, D2-14).
 */
class AddPhotoNumbersData extends Data
{
    /**
     * @param  list<NewPhotoNumberData>  $photoNumbers
     */
    public function __construct(
        public int $entryId,
        public array $photoNumbers,
        public int $assignedBy,
    ) {}
}
