import { CircleCheck, TriangleAlert, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

/**
 * The app's toasts: at the bottom, on the inline end side, with a close
 * button (design-system.md DS-40).
 */
function Toaster({ ...props }: ToasterProps) {
    const { t } = useTranslation();
    const { resolvedTheme } = useTheme();
    const { direction } = useLanguage();

    useFlashToast();

    return (
        <Sonner
            theme={resolvedTheme}
            className="toaster group"
            dir={direction}
            position={direction === 'rtl' ? 'bottom-left' : 'bottom-right'}
            offset={20}
            style={
                {
                    // As wide as its text, up to 20 px from both edges; the
                    // library's own limit is 356 px (DS-40).
                    '--width': 'calc(100% - 40px)',
                    // In dark the library colours the close button of unstyled
                    // toasts too; these keep it a ghost button (DS-40).
                    '--normal-bg': 'transparent',
                    '--normal-bg-hover': 'var(--accent)',
                    '--normal-text': 'var(--card-foreground)',
                } as CSSProperties
            }
            closeButton
            icons={{
                success: (
                    <CircleCheck
                        className="size-5 text-success-foreground"
                        aria-hidden="true"
                    />
                ),
                warning: (
                    <TriangleAlert
                        className="size-5 text-status-duplicate-photo-number-foreground"
                        aria-hidden="true"
                    />
                ),
                error: (
                    <TriangleAlert
                        className="size-5 text-status-failed-backup-foreground"
                        aria-hidden="true"
                    />
                ),
                close: <X className="size-4" aria-hidden="true" />,
            }}
            toastOptions={{
                unstyled: true,
                closeButtonAriaLabel: t('navigation.close'),
                classNames: {
                    toast: 'flex items-center gap-2.5 rounded-[10px] border bg-card px-4 py-3 font-sans text-sm font-medium text-card-foreground shadow-lg',
                    closeButton:
                        'order-last inline-flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                },
            }}
            {...props}
        />
    );
}

export { Toaster };
