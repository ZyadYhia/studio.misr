<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * A prefix's new value, already validated: required and unique, any
 * characters (PRD 02 D2-40).
 */
class UpdatePhotoNumberPrefixData extends Data
{
    public function __construct(
        public int $id,
        public string $value,
    ) {}
}
