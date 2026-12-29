<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An entry found by the search (PRD 02 D2-6 – D2-8, D2-57). Who entered it is
 * not sent (D2-30). Times are already in Cairo time (architecture.md §5).
 */
#[TypeScript]
class SearchResultData extends Data
{
    /**
     * @param  string|null  $mobile  Null when there is none, or without "See customer mobile" (D2-57 j).
     * @param  string  $date  Cairo day it was entered, YYYY-MM-DD.
     * @param  string  $time  Cairo time it was entered, HH:MM.
     * @param  bool  $isThisYear  Whether the Cairo day is in this year; an earlier one shows its year.
     * @param  EntryEditAccessData|null  $edit  Null for a user who never edits entries (D2-59 a).
     */
    public function __construct(
        public int $id,
        public string $name,
        public ?string $extra1,
        public ?string $extra2,
        public ?string $mobile,
        public string $date,
        public string $time,
        public bool $isToday,
        public bool $isYesterday,
        public bool $isThisYear,
        public PrintStatusData $print,
        public ?EntryEditAccessData $edit,
    ) {}
}
