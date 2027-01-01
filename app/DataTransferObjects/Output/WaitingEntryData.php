<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An entry on the waiting list (PRD 02 D2-12, D2-15, D2-54). Times are
 * already in Cairo time (architecture.md §5).
 */
#[TypeScript]
class WaitingEntryData extends Data
{
    /**
     * @param  string|null  $info  Extra info 1, or extra info 2 when it is empty.
     * @param  string  $date  Cairo day it was entered, YYYY-MM-DD.
     * @param  string  $time  Cairo time it was entered, HH:MM.
     * @param  bool  $isThisYear  Whether the Cairo day is in this year; an earlier one shows its year.
     * @param  string|null  $mobileEnding  The last 4 digits of the mobile, when entered and the user may see it (D2-54 g).
     * @param  list<string>  $photoNumbers  The full photo numbers already added, in the order added.
     * @param  EntryEditAccessData|null  $edit  Null for a user who never edits entries (D2-59 a).
     */
    public function __construct(
        public int $id,
        public string $name,
        public ?string $info,
        public string $date,
        public string $time,
        public bool $isToday,
        public bool $isYesterday,
        public bool $isThisYear,
        public ?string $mobileEnding,
        public int $photosExpected,
        public array $photoNumbers,
        public ?EntryEditAccessData $edit,
    ) {}
}
