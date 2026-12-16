import { Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useLanguage } from '@/hooks/use-language';
import { menuFor } from '@/lib/navigation';
import { home } from '@/routes';

/**
 * The PC sidebar: on the start side (right in Arabic), collapsible to icons
 * (design-system.md DS-18), with only the screens the user may open (DS-25).
 */
export function AppSidebar() {
    const { t } = useTranslation();
    const { navigation } = usePage().props;
    const { direction } = useLanguage();

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            side={direction === 'rtl' ? 'right' : 'left'}
            aria-label={t('navigation.label')}
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={menuFor(navigation?.screens ?? [])} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
