import { X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FilterChip } from '@/components/filter-chip';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDelayedSearch } from '@/hooks/use-delayed-search';
import type { Filters, SearchQuery } from './types';

const PERIODS: { period: App.Enums.SearchPeriod; label: string }[] = [
    { period: 'today', label: 'entries.today' },
    { period: 'yesterday', label: 'entries.yesterday' },
    { period: 'last_24_hours', label: 'search.last_24_hours' },
    { period: 'last_7_days', label: 'search.last_7_days' },
];

const NO_DATE = { period: undefined, from: undefined, to: undefined };

/** Whether the results are of a chosen day or period (PRD 02 D2-47). */
export function hasDate({ period, from, to, error }: Filters): boolean {
    // A backwards range is shown in its fields, but not searched.
    return (
        period !== null || (error !== 'range' && (from !== null || to !== null))
    );
}

/**
 * The quick picks, and a day or a range in two date fields (PRD 02 D2-28,
 * D2-46, D2-57 g – i; design-system.md DS-42).
 */
export function DateFilter({
    filters,
    disabled,
    onChange,
}: {
    filters: Filters;
    disabled: boolean;
    onChange: (changes: Partial<SearchQuery>) => void;
}) {
    const { t } = useTranslation();
    // Opening the fields searches nothing: a quick pick chosen before stays
    // until a date is chosen (D2-57 g).
    const [custom, setCustom] = useState(
        filters.from !== null || filters.to !== null,
    );

    const setFrom = useCallback(
        (from: string | undefined) =>
            // A chosen date takes the place of a quick pick.
            onChange(
                from === undefined ? { from } : { period: undefined, from },
            ),
        [onChange],
    );
    const setTo = useCallback(
        (to: string | undefined) =>
            onChange(to === undefined ? { to } : { period: undefined, to }),
        [onChange],
    );

    function clear(): void {
        setCustom(false);
        onChange(NO_DATE);
    }

    function pick(period: App.Enums.SearchPeriod): void {
        setCustom(false);
        onChange({ ...NO_DATE, period });
    }

    return (
        <div className="flex flex-col gap-2.5">
            <div
                role="group"
                aria-labelledby="search-date"
                className="flex flex-wrap items-center gap-2"
            >
                <Label asChild>
                    <span id="search-date" className="me-1">
                        {t('search.date')}
                    </span>
                </Label>
                {PERIODS.map(({ period, label }) => {
                    const on = !custom && filters.period === period;

                    return (
                        <FilterChip
                            key={period}
                            on={on}
                            disabled={disabled}
                            onClick={() => (on ? clear() : pick(period))}
                            data-test={`period-${period}`}
                        >
                            {t(label)}
                        </FilterChip>
                    );
                })}
                <FilterChip
                    on={custom}
                    disabled={disabled}
                    onClick={() => (custom ? clear() : setCustom(true))}
                    data-test="period-custom"
                >
                    {t('search.custom')}
                </FilterChip>
                {hasDate(filters) && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={clear}
                        data-test="clear-date"
                    >
                        <X aria-hidden="true" />
                        {t('search.clear_date')}
                    </Button>
                )}
            </div>
            {custom && (
                <div className="flex flex-wrap items-end gap-3">
                    <DayField
                        id="search-from"
                        label={t('search.from')}
                        shown={filters.from ?? ''}
                        today={filters.today}
                        disabled={disabled}
                        onChoose={setFrom}
                    />
                    <DayField
                        id="search-to"
                        label={t('search.to')}
                        shown={filters.to ?? ''}
                        today={filters.today}
                        disabled={disabled}
                        onChoose={setTo}
                    />
                    <span className="pb-2.5 text-[13px] text-muted-foreground">
                        {t('search.date_hint')}
                    </span>
                </div>
            )}
            {/* What was left out of the search (D2-57 h, PRD 03 D3-54). */}
            <InputError
                role="alert"
                message={
                    filters.error === null
                        ? undefined
                        : t(`activity.filters.errors.${filters.error}`)
                }
                data-test="filter-error"
            />
        </div>
    );
}

/** One date field; empty is no limit, and no day after today (D2-57 g, h). */
function DayField({
    id,
    label,
    shown,
    today,
    disabled,
    onChoose,
}: {
    id: string;
    label: string;
    shown: string;
    today: string;
    disabled: boolean;
    onChoose: (day: string | undefined) => void;
}) {
    const chooseTyped = useCallback(
        (day: string | undefined) => {
            if (day === undefined || day <= today) {
                onChoose(day);
            }
        },
        [onChoose, today],
    );
    // A date typed with the keyboard passes through other years (0002, 0020
    // …), so it is asked for once typing stops.
    const [typed, setTyped] = useDelayedSearch(shown, chooseTyped);

    return (
        <div className="flex w-[200px] flex-col gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                type="date"
                className="tabular-nums"
                max={today}
                disabled={disabled}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                // A day after today: back to the day shown.
                onBlur={() => {
                    if (typed > today) {
                        setTyped(shown);
                    }
                }}
                data-test={id}
            />
        </div>
    );
}
