<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * No photo is marked printed while its entry still misses a photo number
 * (PRD 02 D2-42).
 */
class MissingPhotoNumbersException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The entry is still missing a photo number.');
    }
}
