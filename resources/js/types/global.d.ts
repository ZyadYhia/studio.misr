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
            } | null;
            sidebarOpen: boolean;
            locale: App.Enums.Locale;
            theme: App.Enums.Theme | null;
            [key: string]: unknown;
        };
    }
}
