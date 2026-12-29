<?php

namespace App\Enums;

/**
 * The print status filter of the search (PRD 02 D2-11, D2-57 a). Every entry
 * is under exactly one of them.
 */
enum SearchStatus: string
{
    /** Has all its photo numbers, and at least one photo isn't printed. */
    case NotPrinted = 'not_printed';

    /** Has all its photo numbers, and every photo is printed. */
    case Printed = 'printed';

    /** Still missing a photo number, whatever is printed. */
    case Waiting = 'waiting';
}
