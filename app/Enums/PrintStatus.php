<?php

namespace App\Enums;

/**
 * Whether a photo has been printed (PRD 02 D2-9, D2-53).
 */
enum PrintStatus: string
{
    case NotPrinted = 'not_printed';
    case Printed = 'printed';
}
