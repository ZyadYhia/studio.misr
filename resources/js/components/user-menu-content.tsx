import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemeToggle } from '@/components/theme-toggle';
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit as ownAccount } from '@/routes/account';
import type { User } from '@/types';

type Props = {
    user: User;
};

export function UserMenuContent({ user }: Props) {
    const { t } = useTranslation();
    const cleanup = useMobileNavigation();
    const { navigation } = usePage().props;

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-start text-sm">
                    <UserInfo user={user} showUsername={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {/* The language switch and light/dark toggle (design-system.md DS-21). */}
            <DropdownMenuGroup className="grid gap-3 px-1 py-2">
                <div className="grid gap-1.5">
                    <span className="text-xs text-muted-foreground">
                        {t('preferences.language.label')}
                    </span>
                    <LanguageSwitch full />
                </div>
                <div className="grid gap-1.5">
                    <span className="text-xs text-muted-foreground">
                        {t('preferences.theme.label')}
                    </span>
                    <ThemeToggle full />
                </div>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {/* "My account settings" (PRD 03 D3-60, T-024). */}
            {navigation?.account === true && (
                <DropdownMenuItem asChild>
                    <Link
                        className="block w-full cursor-pointer"
                        href={ownAccount()}
                        onClick={cleanup}
                        data-test="my-account-link"
                    >
                        <UserIcon className="me-2" />
                        {t('navigation.my_account')}
                    </Link>
                </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
                <Link
                    className="block w-full cursor-pointer"
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                >
                    <LogOut className="me-2" />
                    {t('auth.logout')}
                </Link>
            </DropdownMenuItem>
        </>
    );
}
