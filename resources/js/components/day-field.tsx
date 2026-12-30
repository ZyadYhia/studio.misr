import { useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDelayedSearch } from '@/hooks/use-delayed-search';
import { cn } from '@/lib/utils';

/**
 * One date field of a filter: a day no later than today, or empty (PRD 02
 * D2-57 g, h, D2-58 e).
 */
export function DayField({
    id,
    label,
    shown,
    today,
    disabled = false,
    className,
    onChoose,
}: {
    id: string;
    label: string;
    /** The day chosen, YYYY-MM-DD, or empty. */
    shown: string;
    today: string;
    disabled?: boolean;
    className?: string;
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
        <div className={cn('flex flex-col gap-2', className)}>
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
