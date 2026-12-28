import type { ComponentProps } from 'react';
import { DialogContent } from '@/components/ui/dialog';

type Props = Omit<
    ComponentProps<typeof DialogContent>,
    'className' | 'showCloseButton'
>;

/**
 * The size and corners of the add photo number and printed photos dialogs
 * (DS-39, DS-40). Their place and shade are those of every dialog (DS-41).
 */
export function EntryDialogContent(props: Props) {
    return (
        <DialogContent
            showCloseButton={false}
            className="rounded-[14px] bg-card sm:max-w-[520px]"
            {...props}
        />
    );
}
