<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The photos printed in a period (PRD 00 D16, PRD 02 D2-58).
 */
#[TypeScript]
class PrintReportData extends Data
{
    /**
     * @param  string|null  $from  First Cairo day counted, YYYY-MM-DD; null counts from the start.
     * @param  string|null  $to  Last Cairo day counted, YYYY-MM-DD; null counts until today.
     * @param  int  $total  Also the number of names in all.
     * @param  list<PrintReportStaffData>  $staff  The highest count first.
     * @param  list<PrintReportNameData>  $names  The names shown so far.
     */
    public function __construct(
        public ?string $from,
        public ?string $to,
        public int $total,
        public array $staff,
        public array $names,
    ) {}
}
