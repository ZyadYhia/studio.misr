<?php

namespace App\Enums;

/**
 * What the sentence on the edit screen says about the time (PRD 02 D2-59 b,
 * c, j – l).
 */
enum EntryEditWindow: string
{
    /** The data can be edited at any time. */
    case AnyTime = 'any_time';

    /** The data can be edited until its 10 minutes end. */
    case Open = 'open';

    /** The data's 10 minutes are over, but not those of the user's own numbers. */
    case OwnNumbers = 'own_numbers';

    /** The 10 minutes are over. */
    case Closed = 'closed';

    /** The user may correct photo numbers, but not edit the data. */
    case NumbersOnly = 'numbers_only';
}
