<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A saved photo number as corrected on the edit screen, already validated
 * (PRD 02 D2-4, D2-43, D2-59 f, g).
 */
class CorrectedPhotoNumberData extends Data
{
    public function __construct(
        public int $id,
        public string $prefix,
        public string $number,
    ) {}
}
