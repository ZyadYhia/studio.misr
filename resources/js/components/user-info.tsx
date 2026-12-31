import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { roleLabel } from '@/lib/roles';
import type { User } from '@/types';

/**
 * The avatar (one letter on the soft brand fill) and the name, with the
 * username (user menu) or the given account's role (sidebar footer) under it
 * (design-system.md DS-29, PRD 03 D3-46).
 */
export function UserInfo({
    user,
    showUsername = false,
    role,
}: {
    user: User;
    showUsername?: boolean;
    /** The account's role (`auth.role` for the signed-in user); omit to hide it. */
    role?: string | null;
}) {
    const { t } = useTranslation();
    const getInitials = useInitials();
    const label = roleLabel(t, role ?? null);

    return (
        <>
            <Avatar className="size-8 overflow-hidden rounded-md">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback
                    className="rounded-md bg-brand-50 font-bold text-primary dark:bg-brand-950"
                    data-test="user-avatar"
                >
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-bold">{user.name}</span>
                {showUsername && (
                    <span
                        className="truncate font-mono text-xs text-muted-foreground"
                        dir="ltr"
                    >
                        {user.username}
                    </span>
                )}
                {label !== '' && (
                    <span
                        className="truncate text-xs text-muted-foreground"
                        data-test="user-role"
                    >
                        {label}
                    </span>
                )}
            </div>
        </>
    );
}
