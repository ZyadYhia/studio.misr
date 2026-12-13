<?php

namespace App\Enums;

/**
 * A "printed" / "not printed" action recorded for the owner report (PRD 02 D2-33).
 */
enum PrintAction: string
{
    case Printed = 'printed';
    case Unprinted = 'unprinted';
}
