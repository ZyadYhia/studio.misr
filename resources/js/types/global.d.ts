import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            /** Null for guests (design-system.md DS-25, PRD 03 D3-41). */
            navigation: {
                /** The menu screens the user may open, in menu order. */
                screens: App.Enums.Screen[];
                /** The landing page, or null when no screen is allowed. */
                home: string | null;
                /** The "عميل" tablet account: customer form only (D1-23). */
                tablet: boolean;
                /** "My account settings" in the user menu (PRD 03 D3-60). */
                account: boolean;
            } | null;
            sidebarOpen: boolean;
            /** The user has "See backup status" (PRD 03 D3-42, D3-43). */
            backupStatus: boolean;
            /** The failed-backup banner, or null (DS-36, T-026). */
            backupNotice: App.DataTransferObjects.Output.BackupNoticeData | null;
            locale: App.Enums.Locale;
            theme: App.Enums.Theme | null;
            [key: string]: unknown;
        };
    }
}
