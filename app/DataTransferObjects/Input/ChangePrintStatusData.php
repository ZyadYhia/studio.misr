<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * The print status of one entry's photos (PRD 02 D2-53): the photos named are
 * printed, the entry's other photos are not.
 */
class ChangePrintStatusData extends Data
{
    /**
     * @param  int  $version  The entry's version the change started from (PRD 02 D2-37).
     * @param  list<int>  $printed  IDs of the entry's photo numbers.
     */
    public function __construct(
        public int $entryId,
        public int $version,
        public array $printed,
        public int $changedBy,
    ) {}
}
