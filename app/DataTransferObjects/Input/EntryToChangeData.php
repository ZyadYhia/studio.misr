<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * One of the entries whose print status changes together (PRD 02 D2-51).
 */
class EntryToChangeData extends Data
{
    /**
     * @param  int  $version  The entry's version the change started from (PRD 02 D2-37).
     * @param  list<int>  $photoNumbers  The photos to set back; not used when marking, which covers every photo.
     */
    public function __construct(
        public int $id,
        public int $version,
        public array $photoNumbers = [],
    ) {}
}
