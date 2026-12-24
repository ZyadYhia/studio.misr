<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * One set of caption fields, already validated (PRD 01 D1-2, D1-11 – D1-15),
 * with the photo numbers typed under it on the staff form (D1-17).
 */
class CaptionData extends Data
{
    /**
     * @param  list<NewPhotoNumberData>  $photoNumbers
     */
    public function __construct(
        public string $name,
        public ?string $mobile,
        public ?string $extra1,
        public ?string $extra2,
        public array $photoNumbers = [],
    ) {}
}
