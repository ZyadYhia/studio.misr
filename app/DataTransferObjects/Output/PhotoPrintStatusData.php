<?php

namespace App\DataTransferObjects\Output;

use App\Enums\PrintStatus;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One photo in the photo dialog (PRD 02 D2-53).
 */
#[TypeScript]
class PhotoPrintStatusData extends Data
{
    public function __construct(
        public int $id,
        public string $fullNumber,
        public PrintStatus $status,
    ) {}
}
