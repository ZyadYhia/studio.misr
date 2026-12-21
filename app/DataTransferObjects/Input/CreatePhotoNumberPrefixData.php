<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A new photo number prefix, already validated: required and unique, any
 * characters (PRD 02 D2-40).
 */
class CreatePhotoNumberPrefixData extends Data
{
    public function __construct(
        public string $value,
    ) {}
}
