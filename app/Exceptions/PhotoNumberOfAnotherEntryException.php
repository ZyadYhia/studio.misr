<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * A print status change named a photo number that isn't the entry's. The
 * screens never send one (PRD 02 D2-53).
 */
class PhotoNumberOfAnotherEntryException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The photo number belongs to another entry.');
    }
}
