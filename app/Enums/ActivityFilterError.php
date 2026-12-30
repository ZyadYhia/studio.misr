<?php

namespace App\Enums;

/**
 * What was wrong with the filters of the activity history (PRD 03 D3-54), the
 * search (PRD 02 D2-57 h) or the printing report (PRD 02 D2-58 e). The page
 * shows one line for it and the rows for the filters that remain.
 */
enum ActivityFilterError: string
{
    /** A "From" day after the "To" day: both dates were left out. */
    case Range = 'range';

    /** Another filter value wasn't valid and was left out. */
    case Invalid = 'invalid';
}
