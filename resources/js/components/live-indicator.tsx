import { useTranslation } from 'react-i18next';
import { useLiveConnected } from '@/hooks/use-live-connection';
import { cn } from '@/lib/utils';

/**
 * The live-connection indicator at the end of the PC header: a dot and a
 * short text (design-system.md DS-27). Hidden at phone width; not used on
 * the «عميل» tablet layout. Not a status badge (DS-13).
 */
export function LiveIndicator({ className }: { className?: string }) {
    const { t } = useTranslation();
    const connected = useLiveConnected();

    return (
        <span
            role="status"
            className={cn(
                'hidden items-center gap-1.5 text-xs text-muted-foreground md:flex',
                className,
            )}
            data-test="live-indicator"
            data-connected={connected}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'size-2 rounded-full',
                    connected ? 'bg-live-connected' : 'bg-live-disconnected',
                )}
            />
            {t(
                connected
                    ? 'navigation.live.connected'
                    : 'navigation.live.disconnected',
            )}
        </span>
    );
}
