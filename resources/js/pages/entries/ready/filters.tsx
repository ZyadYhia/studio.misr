import { ArrowDownUp } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useDelayedSearch } from '@/hooks/use-delayed-search';
import { cn } from '@/lib/utils';
import type { Filters, ReadyQuery } from './types';

/**
 * The day switcher and the sort dropdown (PRD 02 D2-18, D2-45, D2-56;
 * design-system.md DS-24, DS-38). Each keeps the other's choice.
 */
export function ReadyFilters({
    filters,
    disabled,
    onChange,
}: {
    filters: Filters;
    /** While a change is saved: another page would cancel its answer. */
    disabled: boolean;
    onChange: (changes: Partial<ReadyQuery>) => void;
}) {
    const { t } = useTranslation();
    const { day: shown, today, yesterday } = filters;

    const isDay = (day: string): boolean => day !== '' && day <= today;

    const choose = useCallback(
        // Today has no day in the address, so a list open on it moves to the
        // new day at midnight (D2-56 d).
        (day: string) => onChange({ day: day === today ? undefined : day }),
        [today, onChange],
    );
    const chooseTyped = useCallback(
        (day = '') => {
            if (day !== '' && day <= today && day !== shown) {
                choose(day);
            }
        },
        [choose, shown, today],
    );
    // A date typed with the keyboard passes through other years (0002, 0020
    // …), so it is asked for once typing stops.
    const [typed, setTyped] = useDelayedSearch(shown, chooseTyped);

    return (
        <div className="flex flex-wrap items-end gap-3">
            <div
                role="group"
                aria-labelledby="ready-day"
                className="flex flex-col gap-2"
            >
                <Label asChild>
                    <span id="ready-day">{t('ready.day')}</span>
                </Label>
                <div className="flex h-control items-center gap-2">
                    {[
                        { day: today, label: 'entries.today' },
                        { day: yesterday, label: 'entries.yesterday' },
                    ].map(({ day, label }) => (
                        <button
                            key={label}
                            type="button"
                            className={cn(
                                'inline-flex h-8 items-center rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50',
                                day === shown
                                    ? 'border-primary bg-brand-50 text-primary dark:bg-brand-950'
                                    : 'bg-card hover:bg-accent',
                            )}
                            aria-pressed={day === shown}
                            disabled={disabled}
                            onClick={() => choose(day)}
                            data-test={`ready-${label.split('.')[1]}`}
                        >
                            {t(label)}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex w-[200px] flex-col gap-2">
                <Label htmlFor="ready-date">{t('ready.other_day')}</Label>
                <Input
                    id="ready-date"
                    type="date"
                    className="tabular-nums"
                    max={today}
                    disabled={disabled}
                    value={typed}
                    onChange={(event) => setTyped(event.target.value)}
                    // Emptied, or a day after today: back to the day shown.
                    onBlur={() => {
                        if (!isDay(typed)) {
                            setTyped(shown);
                        }
                    }}
                    data-test="ready-date"
                />
            </div>
            <div className="ms-auto flex w-[190px] flex-col gap-2">
                <Label htmlFor="ready-sort">{t('ready.sort')}</Label>
                <Select
                    value={filters.sort}
                    disabled={disabled}
                    onValueChange={(value) =>
                        onChange({ sort: value as App.Enums.SortOrder })
                    }
                >
                    <SelectTrigger
                        id="ready-sort"
                        className="w-full"
                        data-test="ready-sort"
                    >
                        <span className="flex items-center gap-2">
                            <ArrowDownUp
                                className="size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <SelectValue />
                        </span>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="oldest">
                            {t('ready.oldest')}
                        </SelectItem>
                        <SelectItem value="newest">
                            {t('ready.newest')}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
