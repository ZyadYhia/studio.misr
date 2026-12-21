<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * A role created later is removed only when no account has it (PRD 03 D3-40).
 */
class RoleInUseException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('A role that an account has cannot be deleted.');
    }
}
