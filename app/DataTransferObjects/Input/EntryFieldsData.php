<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * An entry's data as sent by the edit screen, already validated (PRD 02
 * D2-35, D2-44).
 */
class EntryFieldsData extends Data
{
    /**
     * @param  bool  $withMobile  False keeps the saved mobile, whatever $mobile is (PRD 02 D2-59 i).
     */
    public function __construct(
        public string $name,
        public ?string $extra1,
        public ?string $extra2,
        public ?string $mobile,
        public bool $withMobile,
        public int $photosExpected,
    ) {}
}
