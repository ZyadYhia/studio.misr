<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * At least one photo number prefix must always exist, so the last one can't
 * be deleted (PRD 02 D2-39).
 */
class LastPhotoNumberPrefixException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The last photo number prefix cannot be deleted.');
    }
}
