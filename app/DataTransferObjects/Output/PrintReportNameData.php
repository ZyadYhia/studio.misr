<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One printing in the customer names (PRD 02 D2-58 b, h). Times are already
 * in Cairo time (architecture.md §5).
 */
#[TypeScript]
class PrintReportNameData extends Data
{
    /**
     * @param  int  $id  The printing's own: a photo printed twice has two rows.
     * @param  string  $date  Cairo day the entry was entered, YYYY-MM-DD.
     * @param  string  $time  Cairo time it was entered, HH:MM.
     * @param  bool  $isThisYear  Whether the Cairo day is in this year; an earlier one shows its year.
     * @param  string  $printedBy  The name of the account that marked it printed.
     */
    public function __construct(
        public int $id,
        public string $name,
        public string $photoNumber,
        public string $date,
        public string $time,
        public bool $isToday,
        public bool $isYesterday,
        public bool $isThisYear,
        public string $printedBy,
    ) {}
}
