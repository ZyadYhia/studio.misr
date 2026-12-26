<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * An entry never has more photo numbers than photos (`photos_expected`). It
 * happens when someone else added numbers while the dialog was open
 * (PRD 02 D2-54).
 */
class TooManyPhotoNumbersException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The entry needs fewer photo numbers than were sent.');
    }
}
