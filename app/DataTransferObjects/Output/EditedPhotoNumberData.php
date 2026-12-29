<?php

namespace App\DataTransferObjects\Output;

use App\Enums\PrintStatus;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * A saved photo number on the edit screen (PRD 02 D2-59).
 */
#[TypeScript]
class EditedPhotoNumberData extends Data
{
    /**
     * @param  bool  $canCorrect  Whether the user may correct it now (D2-4, D2-35).
     */
    public function __construct(
        public int $id,
        public string $prefix,
        public string $number,
        public PrintStatus $status,
        public bool $canCorrect,
    ) {}
}
