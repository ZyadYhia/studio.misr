import { Link } from '@inertiajs/react';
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

/** The sidebar's groups and items, translated (design-system.md DS-25). */
export function NavMain({ groups }: { groups: MenuGroup[] }) {
    const { t } = useTranslation();
    const { isCurrentUrl } = useCurrentUrl();

    return groups.map((group) => (
        <SidebarGroup
            key={group.label}
            className="px-2 py-0"
            data-test={`nav-group-${group.label}`}
        >
            <SidebarGroupLabel>
                {t(`navigation.groups.${group.label}`)}
            </SidebarGroupLabel>
            <SidebarMenu>
                {group.items.map((item) => {
                    const label = t(`navigation.screens.${item.label}`);

                    return (
                        <SidebarMenuItem key={item.screen}>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(item.href)}
                                tooltip={{ children: label }}
                            >
                                <Link
                                    href={item.href}
                                    prefetch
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
