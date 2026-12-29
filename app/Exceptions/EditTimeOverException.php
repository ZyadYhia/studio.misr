<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * The user's 10 minutes to edit the data or correct the photo number are
 * over, or the number is a colleague's (PRD 02 D2-4, D2-10, D2-59 b, c).
 */
class EditTimeOverException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The time to make this change is over.');
    }
}
