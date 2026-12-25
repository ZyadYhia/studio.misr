<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A photo number typed on the staff form, already validated: a prefix from
 * the settings and a number part of English digits, kept as typed
 * (PRD 02 D2-16, D2-23, D2-49).
 */
class NewPhotoNumberData extends Data
{
    public function __construct(
        public string $prefix,
        public string $number,
    ) {}
}
