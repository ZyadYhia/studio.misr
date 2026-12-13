<?php

namespace App\Enums;

/**
 * Whether an entry's photos have been printed (PRD 02 D2-9).
 */
enum PrintStatus: string
{
    case NotPrinted = 'not_printed';
    case Printed = 'printed';
}
