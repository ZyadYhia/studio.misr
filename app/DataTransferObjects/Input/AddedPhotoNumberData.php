<?php

namespace App\DataTransferObjects\Input;

/**
 * A missing photo number typed on the edit screen, with the print status
 * chosen for its photo in the same save (PRD 02 D2-42).
 */
class AddedPhotoNumberData extends NewPhotoNumberData
{
    public function __construct(
        string $prefix,
        string $number,
        public bool $printed = false,
    ) {
        parent::__construct($prefix, $number);
    }
}
