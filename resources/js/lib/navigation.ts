import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ChartColumn,
    ClipboardPen,
    History,
    Hourglass,
    Printer,
    Search,
    Settings,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { index as accounts } from '@/routes/accounts';
import { index as activity } from '@/routes/activity';
import { create, ready, waiting } from '@/routes/entries';
import { index as photoNumberPrefixes } from '@/routes/photo-number-prefixes';
import { printing } from '@/routes/reports';
import { index as roles } from '@/routes/roles';
import { index as search } from '@/routes/search';

export type Screen = App.Enums.Screen;

export type MenuItem = {
    screen: Screen;
    /** Key under `navigation.screens` in the lang files (TDR-013). */
    label: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon: LucideIcon;
};

export type MenuGroup = {
    /** Key under `navigation.groups` in the lang files. */
    label: string;
    items: MenuItem[];
};

/**
 * The sidebar: two groups, items in menu order (design-system.md DS-25,
 * PRD 03 D3-41). Each item opens one screen (architecture.md §4).
 */
export const menu: readonly MenuGroup[] = [
    {
        label: 'daily',
        items: [
            {
                screen: 'entries.create',
                label: 'customer_entry',
                href: create(),
                icon: ClipboardPen,
            },
            {
                screen: 'entries.waiting',
                label: 'waiting_for_photo_number',
                href: waiting(),
                icon: Hourglass,
            },
            {
                screen: 'entries.ready',
                label: 'ready_for_printing',
                href: ready(),
                icon: Printer,
            },
            {
                screen: 'search.index',
                label: 'search',
                href: search(),
                icon: Search,
            },
        ],
    },
    {
        label: 'management',
        items: [
            {
                screen: 'reports.printing',
                label: 'printing_report',
                href: printing(),
                icon: ChartColumn,
            },
            {
                screen: 'activity.index',
                label: 'activity_history',
                href: activity(),
                icon: History,
            },
            {
                screen: 'photo-number-prefixes.index',
                label: 'settings',
                href: photoNumberPrefixes(),
                icon: Settings,
            },
            {
                screen: 'accounts.index',
                label: 'accounts',
                href: accounts(),
                icon: Users,
            },
            {
                screen: 'roles.index',
                label: 'roles_and_permissions',
                href: roles(),
                icon: ShieldCheck,
            },
        ],
    },
];

/**
 * Only the items the user may open, from the screens the server allows
 * (their permissions, TDR-010). A group with no item left is not shown. The
 * server still checks every request (architecture.md §5).
 */
export function menuFor(screens: readonly Screen[]): MenuGroup[] {
    return menu
        .map((group) => ({
            ...group,
            items: group.items.filter((item) => screens.includes(item.screen)),
        }))
        .filter((group) => group.items.length > 0);
}

/** The menu item of a screen, for its title on the placeholder page. */
export function menuItemOf(screen: Screen): MenuItem | undefined {
    return menu
        .flatMap((group) => group.items)
        .find((item) => item.screen === screen);
}
