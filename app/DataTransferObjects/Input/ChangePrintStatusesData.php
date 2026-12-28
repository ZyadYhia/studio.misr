<?php

namespace App\DataTransferObjects\Input;

use App\Enums\PrintStatus;
use Spatie\LaravelData\Data;

/**
 * Several entries marked printed, or set back, at once (PRD 02 D2-51).
 */
class ChangePrintStatusesData extends Data
{
    /**
     * @param  list<EntryToChangeData>  $entries
     */
    public function __construct(
        public PrintStatus $status,
        public array $entries,
        public int $changedBy,
    ) {}
}
