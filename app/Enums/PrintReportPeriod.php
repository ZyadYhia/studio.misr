<?php

namespace App\Enums;

/**
 * The days the printing report counts, in whole Cairo days (PRD 00 D16,
 * PRD 02 D2-58 e, g). Kept by name in the page's address, so the first three
 * move at midnight.
 */
enum PrintReportPeriod: string
{
    case Today = 'today';
    case Yesterday = 'yesterday';

    /** «آخر 7 أيام»: today and the 7 days before it (PRD 02 D2-46). */
    case Last7Days = 'last_7_days';

    /** «يوم محدد»: a day chosen by date. */
    case Day = 'day';

    /** «فترة من – إلى»: one end is enough. */
    case Range = 'range';
}
