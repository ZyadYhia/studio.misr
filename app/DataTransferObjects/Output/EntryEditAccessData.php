<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * Whether a list shows «تعديل» on an entry, and for how long (PRD 02
 * D2-59 a, b). The page counts the seconds down from when it got them, so
 * the PC's own clock doesn't matter.
 */
#[TypeScript]
class EntryEditAccessData extends Data
{
    /**
     * @param  bool  $anyTime  Can be changed with no time limit.
     * @param  int|null  $dataSecondsLeft  Left to edit the data; null when it can't be.
     * @param  int|null  $numberSecondsLeft  Left to correct the last of the user's own numbers; null when there is none.
     */
    public function __construct(
        public bool $anyTime,
        public ?int $dataSecondsLeft,
        public ?int $numberSecondsLeft,
    ) {}
}
