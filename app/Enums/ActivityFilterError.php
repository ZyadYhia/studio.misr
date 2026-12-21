<?php

namespace App\Enums;

/**
 * What was wrong with the activity history's filters (PRD 03 D3-54). The
 * page shows one line for it and the rows for the filters that remain.
 */
enum ActivityFilterError: string
{
    /** A "From" day after the "To" day: both dates were left out. */
    case Range = 'range';

    /** Another filter value wasn't valid and was left out. */
    case Invalid = 'invalid';
}
