<?php

namespace App\DataTransferObjects\Output;

use App\Enums\PrintStatus;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An entry's print status, as every screen with the print control gets it
 * (PRD 02 D2-53). Who printed and when is never part of it (D2-33).
 */
#[TypeScript]
class PrintStatusData extends Data
{
    /**
     * @param  int  $version  Sent back with a change (PRD 02 D2-37).
     * @param  PrintStatus  $status  Printed only when the entry has all its photo numbers and all are printed.
     * @param  int  $photosExpected  Photos in all, also those with no number yet.
     * @param  list<PhotoPrintStatusData>  $photos  In the order their numbers were added.
     */
    public function __construct(
        public int $entryId,
        public int $version,
        public PrintStatus $status,
        public int $photosPrinted,
        public int $photosExpected,
        public array $photos,
    ) {}
}
