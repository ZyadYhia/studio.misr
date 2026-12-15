<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * The account is locked after 5 wrong PIN / password tries (TDR-009, PRD 03 D3-27).
 */
class AccountLockedException extends RuntimeException
{
    public function __construct(public readonly int $minutesLeft)
    {
        parent::__construct("The account is locked for {$minutesLeft} more minute(s).");
    }
}
