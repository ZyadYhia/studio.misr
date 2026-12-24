import StudioLogo from '@/components/studio-logo';
import type { AuthLayoutProps } from '@/types';

/**
 * The login screen's frame (design-system.md DS-28): a card, at most 420 px
 * wide, centred on the muted background, with a 4 px brand bar across its
 * top, and the logo (88 × 112 px, DS-2) centred above the title.
 */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh items-center justify-center bg-muted p-6">
            <div
                className="w-full max-w-[420px] overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm"
                data-test="auth-card"
            >
                <div aria-hidden="true" className="h-1 bg-brand" />
                <div className="flex flex-col gap-6 px-7 py-8">
                    <div className="flex flex-col items-center gap-3 text-center">
                        <StudioLogo size="login" />
                        <div className="flex flex-col gap-1">
                            <h1 className="text-[22px] font-semibold">
                                {title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
