import type { ToggleGroupSingleProps } from '@radix-ui/react-toggle-group';
import type { ComponentProps } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

/**
 * A segmented control on shadcn/ui's ToggleGroup: a `--muted` track with the
 * chosen option as a raised `--background` pill (design-system.md DS-29).
 * Used by the language switch and the light/dark choice, in the user menu
 * (full width) and on the tablet header (DS-9). Follows the PC / tablet
 * control height (DS-11); the options are larger on the tablet (DS-29).
 */
export function SegmentedControl({
    className,
    full = false,
    ...props
}: ToggleGroupSingleProps & {
    full?: boolean;
}) {
    return (
        <ToggleGroup
            data-full={full}
            className={cn(
                'group/segmented h-control gap-1 rounded-lg bg-muted p-1',
                full ? 'flex w-full' : 'inline-flex w-fit',
                className,
            )}
            {...props}
        />
    );
}

export function SegmentedItem({
    className,
    ...props
}: ComponentProps<typeof ToggleGroupItem>) {
    return (
        <ToggleGroupItem
            className={cn(
                'h-full min-w-fit shrink gap-1.5 rounded-md px-3 whitespace-nowrap text-muted-foreground group-data-[full=true]/segmented:flex-1 first:rounded-md last:rounded-md hover:bg-transparent hover:text-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm [.size-tablet_&]:px-4 [.size-tablet_&]:text-base',
                className,
            )}
            {...props}
        />
    );
}
