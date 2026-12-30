import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DayField } from '@/components/day-field';
import { FilterChip } from '@/components/filter-chip';
import InputError from '@/components/input-error';
import { useLanguage } from '@/hooks/use-language';
import { periodText } from './period-text';
import type { ChosenPeriod, Filters, Period, Report } from './types';

const PERIODS: Period[] = ['today', 'yesterday', 'last_7_days', 'day', 'range'];

const NO_DATES = { day: undefined, from: undefined, to: undefined };

/**
 * The days the report counts: the quick picks, a day or a range, and the
 * line that says which days they are (PRD 00 D16, PRD 02 D2-46, D2-58 e, i,
 * j; design-system.md DS-43).
 */
export function PeriodCard({
    filters,
    report,
    onChange,
}: {
    filters: Filters;
    report: Report;
    onChange: (period: ChosenPeriod) => void;
}) {
    const { t } = useTranslation();
    const { language } = useLanguage();
    // What the user chose. Opening the date fields, or emptying them, counts
    // nothing new: the report stays until a date is chosen (D2-58 e, j).
    const [period, setPeriod] = useState(filters.period);
    const [dates, setDates] = useState({
        day: filters.day ?? undefined,
        from: filters.from ?? undefined,
        to: filters.to ?? undefined,
    });
    const { from, to } = dates;

    function pick(picked: Period): void {
        // After a wrong filter the same pick takes its line away.
        if (picked === period && filters.error === null) {
            return;
        }

        setPeriod(picked);
        setDates(NO_DATES);

        if (picked !== 'day' && picked !== 'range') {
            onChange({ ...NO_DATES, period: picked });
        }
    }

    const setDay = useCallback(
        (day: string | undefined) => {
            setDates({ ...NO_DATES, day });

            if (day !== undefined) {
                onChange({ ...NO_DATES, period: 'day', day });
            }
        },
        [onChange],
    );
    const setRange = useCallback(
        (range: Pick<ChosenPeriod, 'from' | 'to'>) => {
            setDates({ ...NO_DATES, ...range });

            if (range.from !== undefined || range.to !== undefined) {
                onChange({ ...NO_DATES, ...range, period: 'range' });
            }
        },
        [onChange],
    );
    const setFrom = useCallback(
        (day: string | undefined) => setRange({ from: day, to }),
        [setRange, to],
    );
    const setTo = useCallback(
        (day: string | undefined) => setRange({ from, to: day }),
        [setRange, from],
    );

    // A backwards range is about its two fields, so it goes with them.
    const error =
        filters.error === 'range' && (from === undefined || to === undefined)
            ? null
            : filters.error;

    return (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
            <div
                role="group"
                aria-labelledby="report-period"
                className="flex flex-wrap items-center gap-2"
            >
                <span id="report-period" className="me-1 text-sm font-semibold">
                    {t('print_report.period')}
                </span>
                {PERIODS.map((each) => (
                    <FilterChip
                        key={each}
                        on={each === period}
                        onClick={() => pick(each)}
                        data-test={`period-${each}`}
                    >
                        {t(`print_report.periods.${each}`)}
                    </FilterChip>
                ))}
            </div>
            {period === 'day' && (
                <DayField
                    id="report-day"
                    className="max-w-[240px]"
                    label={t('print_report.day')}
                    shown={dates.day ?? ''}
                    today={filters.today}
                    onChoose={setDay}
                />
            )}
            {period === 'range' && (
                <div className="flex flex-wrap items-end gap-3">
                    <DayField
                        id="report-from"
                        className="w-[220px]"
                        label={t('print_report.from')}
                        shown={from ?? ''}
                        today={filters.today}
                        onChoose={setFrom}
                    />
                    <DayField
                        id="report-to"
                        className="w-[220px]"
                        label={t('print_report.to')}
                        shown={to ?? ''}
                        today={filters.today}
                        onChoose={setTo}
                    />
                </div>
            )}
            {/* What was left out of the report (D2-58 e, PRD 03 D3-54). */}
            <InputError
                role="alert"
                message={
                    error === null
                        ? undefined
                        : t(`activity.filters.errors.${error}`)
                }
                data-test="filter-error"
            />
            <p
                className="text-[13px] text-muted-foreground"
                role="status"
                data-test="report-period-text"
            >
                {periodText(t, language, report)}
            </p>
        </div>
    );
}
