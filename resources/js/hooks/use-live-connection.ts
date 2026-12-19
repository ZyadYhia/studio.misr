import { useConnectionStatus } from '@laravel/echo-react';
import { liveUpdatesConfigured } from '@/hooks/use-live-reload';

/**
 * Whether the real-time connection to Reverb is up (TDR-018, T-007), for the
 * live-connection indicator (design-system.md DS-27). Any other state —
 * connecting, dropped and being retried, failed, or live updates not set up
 * (liveUpdatesConfigured) — counts as not connected.
 */
export const useLiveConnected: () => boolean =
    // The key is fixed at build time, so a page always calls the same hook.
    liveUpdatesConfigured()
        ? () => useConnectionStatus() === 'connected'
        : () => false;
