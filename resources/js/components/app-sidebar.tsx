import { Link, usePage } from '@inertiajs/react';
import { XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Button } from '@/components/ui/button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { menuFor } from '@/lib/navigation';
import { home } from '@/routes';

/**
 * The PC sidebar: flat, on the start side (right in Arabic), collapsible to
 * icons (design-system.md DS-18, DS-29), with only the screens the user may
 * open (DS-25). `side="left"` is the start side: the sidebar places it with
 * logical classes, so it lands on the right in Arabic. At phone width it is
 * a sheet with the logo, the app name and a close button (DS-2, DS-29).
 */
export function AppSidebar() {
    const { t } = useTranslation();
    const { navigation } = usePage().props;
    const { isMobile, setOpenMobile } = useSidebar();

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            side="left"
            aria-label={t('navigation.label')}
            data-test="app-sidebar"
        >
            <SidebarHeader className="border-b border-sidebar-border px-1 py-3.5">
                <SidebarMenu>
                    <SidebarMenuItem className="flex items-center gap-1">
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            // As tall as the logo, open or collapsed; collapsed
                            // it keeps the logo 12 px from the edge (DS-29).
                            className="h-11.5 gap-2.5 group-data-[collapsible=icon]:h-11.5! group-data-[collapsible=icon]:w-12! group-data-[collapsible=icon]:ps-2!"
                        >
                            <Link href={home()} prefetch>
                                <AppLogo subtitle={!isMobile} />
                            </Link>
                        </SidebarMenuButton>
                        {isMobile && (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 shrink-0"
                                onClick={() => setOpenMobile(false)}
                                aria-label={t('navigation.close')}
                                data-test="sidebar-close"
                            >
                                <XIcon />
                            </Button>
                        )}
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-4 py-2">
                <NavMain groups={menuFor(navigation?.screens ?? [])} />
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
