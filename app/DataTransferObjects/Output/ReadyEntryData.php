<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An entry on the "ready for printing" list (PRD 02 D2-15, D2-18, D2-56).
 * Times are already in Cairo time (architecture.md §5).
 */
#[TypeScript]
class ReadyEntryData extends Data
{
    /**
     * @param  string|null  $info  Extra info 1, or extra info 2 when it is empty.
     * @param  int  $enteredAt  When it was entered, in Unix seconds: the page puts the printed rows it keeps in their place by it.
     * @param  string  $date  Cairo day it was entered, YYYY-MM-DD.
     * @param  string  $time  Cairo time it was entered, HH:MM.
     * @param  bool  $isThisYear  Whether the Cairo day is in this year; an earlier one shows its year.
     */
    public function __construct(
        public int $id,
        public string $name,
        public ?string $info,
        public int $enteredAt,
        public string $date,
        public string $time,
        public bool $isToday,
        public bool $isYesterday,
        public bool $isThisYear,
        public PrintStatusData $print,
    ) {}
}
