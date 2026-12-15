import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The control size tokens (h-control, text-control, DS-11) replace the
// default height and text size when classes are merged.
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            spacing: ['control'],
            text: ['control'],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}
