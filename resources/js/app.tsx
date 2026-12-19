import type { SharedPageProps } from '@inertiajs/core';
import { createInertiaApp } from '@inertiajs/react';
import { AppProviders } from '@/components/app-providers';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import TabletLayout from '@/layouts/tablet-layout';
import '@/lib/i18n';
import { followServerPreferences } from '@/lib/server-preferences';
import { initializeTheme } from '@/lib/theme';
import { liveUpdatesConfigured } from '@/hooks/use-live-reload';
import { configureEcho } from '@laravel/echo-react';

// Live updates (TDR-018): Echo connects to Reverb with the VITE_REVERB_* keys
// from .env (wss:// on Herd, ws:// on localhost in CI). Pages subscribe with
// the useLiveReload hook. Without a Reverb key the app runs without them.
if (liveUpdatesConfigured()) {
    configureEcho({
        broadcaster: 'reverb',
    });
}

// APP_NAME in .env, «Misr Studio» (T-032).
const appName = import.meta.env.VITE_APP_NAME || 'Misr Studio';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name, page) => {
        switch (true) {
            // The "عميل" tablet account has no navigation (PRD 01 D1-23).
            case (page.props as Partial<SharedPageProps>).navigation?.tablet ===
                true:
                return TabletLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return <AppProviders>{app}</AppProviders>;
    },
    progress: {
        color: '#4B5563',
    },
});

// Light / dark from the user's saved choice or the device (DS-6, DS-7), and
// the saved language and theme followed on every page (TDR-013).
initializeTheme();
followServerPreferences();
