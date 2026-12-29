<?php

namespace App\Enums;

/**
 * The date quick picks of the search, in whole Cairo days (PRD 02 D2-46).
 */
enum SearchPeriod: string
{
    case Today = 'today';
    case Yesterday = 'yesterday';

    /** «آخر 24 ساعة»: today and yesterday, not the last 24 clock hours. */
    case Last24Hours = 'last_24_hours';

    /** «آخر 7 أيام»: today and the 7 days before it. */
    case Last7Days = 'last_7_days';
}
