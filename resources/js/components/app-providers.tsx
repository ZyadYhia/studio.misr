import type { ReactNode } from 'react';
import { DirectionProvider } from '@/components/ui/direction';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useLanguage } from '@/hooks/use-language';

/**
 * Wraps every page: the text direction follows the language on screen, so
 * shadcn/ui components lay out RTL in Arabic and LTR in English (TDR-004).
 */
export function AppProviders({ children }: { children: ReactNode }) {
    const { direction } = useLanguage();

    return (
        <DirectionProvider dir={direction}>
            <TooltipProvider delayDuration={0}>
                {children}
                <Toaster />
            </TooltipProvider>
        </DirectionProvider>
    );
}
