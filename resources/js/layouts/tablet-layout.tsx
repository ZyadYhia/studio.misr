import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemeToggle } from '@/components/theme-toggle';
import { TemporaryLanguage } from '@/hooks/use-language';

/**
 * The "عميل" tablet's layout (the customer form, T-010): larger controls and
 * text (DS-11), the light/dark toggle (DS-9) and a language switch that is
 * never saved to the account (PRD 01 D1-24, TDR-013).
 */
export default function TabletLayout({ children }: { children: ReactNode }) {
    return (
        <TemporaryLanguage>
            <div
                className="size-tablet flex min-h-svh flex-col bg-background text-control"
                data-test="tablet-layout"
            >
                <header className="flex flex-wrap items-center justify-end gap-4 border-b border-border p-4">
                    <LanguageSwitch />
                    <ThemeToggle />
                </header>
                <main className="flex-1 p-6">{children}</main>
            </div>
        </TemporaryLanguage>
    );
}
