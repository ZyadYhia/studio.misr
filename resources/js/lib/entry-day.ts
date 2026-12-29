import type { TFunction } from 'i18next';

/** The day an entry was entered, in Cairo time, as the server sends it. */
type EntryDay = {
    date: string;
    isToday: boolean;
    isYesterday: boolean;
    isThisYear: boolean;
};

/**
 * The day an entry was entered: «النهاردة», «امبارح», or «الثلاثاء 15
 * ديسمبر», with the year when it isn't this one (PRD 02 D2-54, D2-56).
 * Digits are English in both languages.
 */
export function dayText(
    t: TFunction,
    language: App.Enums.Locale,
    entry: EntryDay,
): string {
    if (entry.isToday) {
        return t('entries.today');
    }

    if (entry.isYesterday) {
        return t('entries.yesterday');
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
