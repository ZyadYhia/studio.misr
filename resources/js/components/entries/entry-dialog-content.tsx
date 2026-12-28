import type { ComponentProps } from 'react';
import { DialogContent } from '@/components/ui/dialog';

type Props = Omit<
    ComponentProps<typeof DialogContent>,
    'className' | 'overlayClassName' | 'showCloseButton'
>;

/**
 * The place, shade and size of the add photo number and printed photos
 * dialogs: 72 px from the top, over the design's shade (DS-39, DS-40).
 */
export function EntryDialogContent(props: Props) {
    return (
        <DialogContent
            showCloseButton={false}
            overlayClassName="bg-dialog-overlay"
            className="top-18 max-h-[calc(100svh-5.5rem)] translate-y-0 overflow-auto rounded-[14px] bg-card sm:max-w-[520px]"
            {...props}
        />
    );
}
