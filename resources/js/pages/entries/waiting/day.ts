import type { TFunction } from 'i18next';
import type { WaitingEntry } from './types';

/**
 * The day an entry was entered: «النهاردة», «امبارح», or «الثلاثاء 15
 * ديسمبر», with the year when it isn't this one (PRD 02 D2-54). Digits are
 * English in both languages.
 */
export function dayText(
    t: TFunction,
    language: App.Enums.Locale,
    entry: WaitingEntry,
): string {
    if (entry.isToday) {
        return t('waiting.today');
    }

    if (entry.isYesterday) {
        return t('waiting.yesterday');
    }

    const width = language === 'ar' ? 'long' : 'short';
    const parts = new Intl.DateTimeFormat(
        language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
        {
            weekday: width,
            day: 'numeric',
            month: width,
            year: 'numeric',
            timeZone: 'UTC',
        },
    ).formatToParts(new Date(`${entry.date}T00:00:00Z`));
    const part = (type: Intl.DateTimeFormatPartTypes): string =>
        parts.find((each) => each.type === type)?.value ?? '';

    return [
        part('weekday'),
        part('day'),
        part('month'),
        ...(entry.isThisYear ? [] : [part('year')]),
    ].join(' ');
}

/** «•••• 4821», or «—» without a mobile. */
export function mobileText(entry: WaitingEntry): string {
    return entry.mobileEnding === null ? '—' : `•••• ${entry.mobileEnding}`;
}
