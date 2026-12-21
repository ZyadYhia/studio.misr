<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * A studio owner who logs in with a password can't be moved to a PIN-only
 * role; their login is reset to a PIN first (PRD 03 D3-18, D3-56).
 */
class AccountUsesPasswordException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('An account that logs in with a password can only have the studio owner role.');
    }
}
