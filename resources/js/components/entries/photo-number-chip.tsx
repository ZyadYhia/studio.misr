import { cn } from '@/lib/utils';

/** One full photo number, as the designs show it (DS-39, DS-40, DS-42). */
export function PhotoNumberChip({
    number,
    className,
}: {
    number: string;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex h-[26px] items-center rounded-md bg-muted px-2 font-mono text-[13px] font-semibold',
                className,
            )}
            dir="ltr"
        >
            {number}
        </span>
    );
}
