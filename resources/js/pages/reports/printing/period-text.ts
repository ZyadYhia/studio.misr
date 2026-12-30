import type { TFunction } from 'i18next';
import { dateParts } from '@/lib/entry-day';
import type { Report } from './types';

/**
 * Which days the report counts, always with the year (PRD 02 D2-58 e, i):
 * «الخميس 17 ديسمبر 2026», «من 10 إلى 17 ديسمبر 2026», «من 28 نوفمبر 2026
 * إلى 5 ديسمبر 2026», «من 1 ديسمبر 2026 لحد النهاردة» or «لحد 5 ديسمبر
 * 2026».
 */
export function periodText(
    t: TFunction,
    language: App.Enums.Locale,
    { from, to }: Pick<Report, 'from' | 'to'>,
): string {
    const text = (
        date: string,
        ...types: Intl.DateTimeFormatPartTypes[]
    ): string => types.map(dateParts(language, date, 'long')).join(' ');
    const day = (date: string): string => text(date, 'day', 'month', 'year');

    if (from === null) {
        return to === null
            ? ''
            : t('print_report.counted.until', { to: day(to) });
    }

    if (to === null) {
        return t('print_report.counted.since', { from: day(from) });
    }

    if (from === to) {
        return text(from, 'weekday', 'day', 'month', 'year');
    }

    // Both are YYYY-MM-DD: the first 7 characters are the month.
    return from.slice(0, 7) === to.slice(0, 7)
        ? t('print_report.counted.month', {
              from: text(from, 'day'),
              to: day(to),
          })
        : t('print_report.counted.between', { from: day(from), to: day(to) });
}
