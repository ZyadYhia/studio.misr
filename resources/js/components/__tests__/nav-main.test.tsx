import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { NavMain } from '@/components/nav-main';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { showLanguage } from '@/lib/i18n';
import type { Screen } from '@/lib/navigation';
import { menuFor } from '@/lib/navigation';

const page = vi.hoisted(() => ({ url: '', component: '' }));

// Links render as plain anchors; visiting them is covered by Playwright.
vi.mock('@inertiajs/react', () => ({
    usePage: () => ({ ...page, props: {} }),
    Link: ({
        href,
        children,
        ...props
    }: {
        href: string | { url: string };
        children: ReactNode;
    }) => (
        <a href={typeof href === 'string' ? href : href.url} {...props}>
            {children}
        </a>
    ),
}));

// The screens each built-in role's permissions open (PRD 03 permission
// table), as the server sends them in `navigation.screens`.
const staff: Screen[] = [
    'entries.create',
    'entries.waiting',
    'entries.ready',
    'search.index',
];
const owner: Screen[] = [
    ...staff,
    'reports.printing',
    'activity.index',
    'photo-number-prefixes.index',
    'accounts.index',
];
const superAdmin: Screen[] = [...owner, 'roles.index'];

function renderMenu(screens: Screen[]) {
    return render(
        <TooltipProvider>
            <SidebarProvider>
                <NavMain groups={menuFor(screens)} />
            </SidebarProvider>
        </TooltipProvider>,
    );
}

const labels = () =>
    screen.queryAllByRole('link').map((link) => link.textContent);

describe('NavMain', () => {
    beforeEach(() => {
        showLanguage('en');
        page.url = '/entries/waiting';
        page.component = 'entries/waiting/index';
    });

    it('shows staff only the daily work screens', () => {
        renderMenu(staff);

        expect(labels()).toEqual([
            'Customer entry',
            'Waiting for photo number',
            'Ready for printing',
            'Search',
        ]);
        expect(screen.getByText('Daily work')).toBeVisible();
        expect(screen.queryByText('Management')).toBeNull();
    });

    it('shows the studio owner everything but roles and permissions', () => {
        renderMenu(owner);

        expect(labels()).toEqual([
            'Customer entry',
            'Waiting for photo number',
            'Ready for printing',
            'Search',
            'Printing report',
            'Activity history',
            'Settings',
            'Accounts',
        ]);
    });

    it('shows the super admin every screen, in two groups', () => {
        renderMenu(superAdmin);

        const management = screen
            .getByText('Management')
            .closest('[data-test="nav-group-management"]');

        expect(labels()).toHaveLength(9);
        expect(
            within(management as HTMLElement)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual([
            'Printing report',
            'Activity history',
            'Settings',
            'Accounts',
            'Roles & permissions',
        ]);
    });

    it('shows nothing to "عميل" or a role with no screen', () => {
        renderMenu([]);

        expect(screen.queryAllByRole('link')).toHaveLength(0);
        expect(screen.queryByText('Daily work')).toBeNull();
    });

    it('hides a group with no allowed item', () => {
        renderMenu(['reports.printing']);

        expect(labels()).toEqual(['Printing report']);
        expect(screen.queryByText('Daily work')).toBeNull();
    });

    it('marks only «البحث» on the edit screen, which has no item (T-058)', () => {
        page.url = '/entries/7/edit';
        page.component = 'entries/edit/index';
        const active = () =>
            screen
                .queryAllByRole('link')
                .filter((link) => link.dataset.active === 'true')
                .map((link) => link.textContent);

        const { unmount } = renderMenu(staff);
        expect(active()).toEqual(['Search']);
        unmount();

        renderMenu(staff.filter((allowed) => allowed !== 'search.index'));
        expect(active()).toEqual([]);
    });

    it('marks the current screen and links each item to its URL', () => {
        renderMenu(staff);

        const waiting = screen.getByRole('link', {
            name: 'Waiting for photo number',
        });

        expect(waiting).toHaveAttribute('href', '/entries/waiting');
        expect(waiting).toHaveAttribute('data-active', 'true');
        // The primary icon, and the 3 px brand marker on the sidebar's start
        // edge, on the current screen only (DS-29).
        expect(waiting).toHaveClass('data-[active=true]:[&>svg]:text-primary');
        expect(waiting.closest('li')).toHaveClass(
            'before:-start-2',
            'before:w-[3px]',
            'before:bg-brand',
        );
        expect(
            screen.getByRole('link', { name: 'Search' }).closest('li'),
        ).not.toHaveClass('before:bg-brand');
    });

    it('names the collapse button in the user language', () => {
        showLanguage('ar');
        render(
            <TooltipProvider>
                <SidebarProvider>
                    <SidebarTrigger />
                </SidebarProvider>
            </TooltipProvider>,
        );

        expect(
            screen.getByRole('button', { name: 'إظهار أو إخفاء القائمة' }),
        ).toBeVisible();
    });

    it('shows the labels in Arabic', () => {
        showLanguage('ar');
        renderMenu(superAdmin);

        expect(screen.getByText('العمل اليومي')).toBeVisible();
        expect(screen.getByText('الإدارة')).toBeVisible();
        expect(labels()).toEqual([
            'إدخال بيانات عميل',
            'في انتظار رقم الصورة',
            'جاهز للطباعة',
            'البحث',
            'تقرير الطباعة',
            'سجل النشاط',
            'الإعدادات',
            'الحسابات',
            'الأدوار والصلاحيات',
        ]);
    });
});
