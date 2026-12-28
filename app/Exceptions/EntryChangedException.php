<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Someone else changed the entry after the user's screen loaded it, so the
 * change is refused (PRD 02 D2-37, architecture.md §5).
 */
class EntryChangedException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The entry was changed by someone else.');
    }
}
