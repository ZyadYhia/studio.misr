import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/components/language-switch';
import StudioLogo from '@/components/studio-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { TemporaryLanguage } from '@/hooks/use-language';

/**
 * The "عميل" tablet's layout (the customer form, T-010, which sets its own
 * padding as the Tablet design): larger controls and
 * text (DS-11), and a header with a 4 px brand line on top, «Misr Studio»
 * after the logo (48 × 62 px, DS-2) and, on the end side, the language
 * switch — never saved to the account (PRD 01 D1-24, TDR-013) — and the
 * two-option light/dark control (DS-9, DS-21). No live indicator (DS-27).
 */
export default function TabletLayout({ children }: { children: ReactNode }) {
    const { name } = usePage().props;

    return (
        <TemporaryLanguage>
            <div
                className="size-tablet flex min-h-svh flex-col bg-background text-control"
                data-test="tablet-layout"
            >
                <header
                    className="relative flex flex-wrap items-center gap-4 border-b border-border px-6 py-3 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-brand"
                    data-test="tablet-header"
                >
                    <StudioLogo size="tablet" />
                    <strong className="text-xl">{name}</strong>
                    <div className="ms-auto flex items-center gap-3">
                        <LanguageSwitch />
                        <ThemeToggle iconOnly />
                    </div>
                </header>
                <main className="flex-1">{children}</main>
            </div>
        </TemporaryLanguage>
    );
}
