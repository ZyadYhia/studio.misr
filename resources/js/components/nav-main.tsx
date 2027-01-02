import { Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { MenuGroup } from '@/lib/navigation';
import { cn } from '@/lib/utils';

/** The sidebar's groups and items, translated (design-system.md DS-25). */
export function NavMain({ groups }: { groups: MenuGroup[] }) {
    const { t } = useTranslation();
    const { component } = usePage();
    const { isCurrentUrl } = useCurrentUrl();

    return groups.map((group) => (
        <SidebarGroup
            key={group.label}
            className="gap-0.5 px-2 py-0"
            data-test={`nav-group-${group.label}`}
        >
            <SidebarGroupLabel className="h-7.5 text-muted-foreground group-data-[collapsible=icon]:hidden">
                {t(`navigation.groups.${group.label}`)}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                    const label = t(`navigation.screens.${item.label}`);
                    const active =
                        isCurrentUrl(item.href) ||
                        item.pages?.includes(component) === true;

                    return (
                        <SidebarMenuItem
                            key={item.screen}
                            // Active: a 3 px brand marker on the sidebar's
                            // start edge, outside the row (DS-29).
                            className={cn(
                                active &&
                                    'before:absolute before:inset-y-2 before:-start-2 before:w-[3px] before:rounded-full before:bg-brand',
                            )}
                        >
                            <SidebarMenuButton
                                asChild
                                isActive={active}
                                tooltip={{ children: label }}
                                // 36 px rows with 20 px icons. Active: accent
                                // background, semi-bold, primary icon (brand-400
                                // in dark) (DS-29).
                                className="h-9 gap-2.5 px-2.5 group-data-[collapsible=icon]:h-9! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:px-2.5! data-[active=true]:font-semibold [&>svg]:size-5 data-[active=true]:[&>svg]:text-primary dark:data-[active=true]:[&>svg]:text-brand-400"
                            >
                                <Link
                                    href={item.href}
                                    data-test={`nav-${item.screen}`}
                                >
                                    <item.icon />
                                    <span>{label}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    ));
}
