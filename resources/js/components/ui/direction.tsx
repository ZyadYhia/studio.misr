import { DirectionProvider as DirectionPrimitive } from '@radix-ui/react-direction';
import type { ReactNode } from 'react';

// shadcn/ui RTL support (components.json "rtl": true, TDR-004): Radix
// components read the text direction from this provider.
function DirectionProvider({
    dir,
    children,
}: {
    dir: 'ltr' | 'rtl';
    children: ReactNode;
}) {
    return <DirectionPrimitive dir={dir}>{children}</DirectionPrimitive>;
}

export { DirectionProvider };
