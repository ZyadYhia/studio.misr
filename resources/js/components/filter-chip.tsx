import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** One quick pick of a filter, such as «النهاردة», as the designs show it. */
export function FilterChip({
    on,
    className,
    ...props
}: ComponentProps<'button'> & { on: boolean }) {
    return (
        <button
            type="button"
            className={cn(
                'inline-flex h-8 items-center rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50',
                on
                    ? 'border-brand bg-brand-50 text-primary dark:bg-brand-950 dark:text-brand-400'
                    : 'bg-background hover:bg-muted',
                className,
            )}
            aria-pressed={on}
            {...props}
        />
    );
}
