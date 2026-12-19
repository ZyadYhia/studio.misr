import { Breadcrumbs } from '@/components/breadcrumbs';
import { LiveIndicator } from '@/components/live-indicator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

/**
 * The app-shell header (design-system.md DS-29): 56 px, a 3 px brand line on
 * its top edge, the collapse button (the menu button at phone width), a
 * divider, the breadcrumb and the live-connection indicator (DS-27).
 */
export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header
            className="relative flex h-14 shrink-0 items-center gap-2 border-b border-border px-4 before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-brand"
            data-test="app-header"
        >
            <SidebarTrigger />
            <div aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />
            <Breadcrumbs breadcrumbs={breadcrumbs} />
            <LiveIndicator className="ms-auto" />
        </header>
    );
}
