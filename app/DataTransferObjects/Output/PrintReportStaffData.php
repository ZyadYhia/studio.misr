<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * How many photos one account marked printed (PRD 02 D2-34, D2-58 d).
 */
#[TypeScript]
class PrintReportStaffData extends Data
{
    public function __construct(
        public int $id,
        public string $name,
        public int $count,
    ) {}
}
