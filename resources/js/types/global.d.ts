import type { Auth } from '@/types/auth';
import type { FlashToast } from '@/types/ui';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        /** One-time data sent with the next page (Inertia::flash). */
        flashDataType: {
            toast?: FlashToast;
            /** The entry's latest numbers, when a save didn't fit (D2-54). */
            waitingEntry?: App.DataTransferObjects.Output.WaitingEntryData;
            /** What changing one entry's print status did (D2-52, D2-56). */
            printStatus?: App.DataTransferObjects.Output.PrintStatusChangedData;
            /** What changing several entries at once did (D2-51). */
            printStatuses?: App.DataTransferObjects.Output.PrintStatusesChangedData;
        };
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
