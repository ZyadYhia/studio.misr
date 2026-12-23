import { Head } from '@inertiajs/react';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { LoginCard } from './login-card';
import { ProfileCard } from './profile-card';

type Props = {
    account: App.DataTransferObjects.Output.OwnAccountData;
    abilities: App.DataTransferObjects.Output.OwnAccountAbilitiesData;
};

/**
 * "My account settings" (PRD 03 D3-29, D3-30, D3-33, D3-60; My account
 * settings design). Each card shows only with its own permission; without the
 * login one, a note says who changes the PIN. The server checks every save
 * again (architecture.md §5).
 */
export default function OwnAccount({ account, abilities }: Props) {
    const { t } = useTranslation();
    const title = t('account.title');

    usePageTitleBreadcrumb(title);

    return (
        <>
            <Head title={title} />

            <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold md:text-2xl">{title}</h1>
                    <p className="text-sm text-muted-foreground">
                        {t('account.subtitle')}
                    </p>
                </header>

                {abilities.editProfile && <ProfileCard account={account} />}

                {abilities.changeLogin ? (
                    <LoginCard account={account} />
                ) : (
                    <Alert role="note" data-test="staff-note">
                        <Info />
                        <AlertTitle className="line-clamp-none font-normal">
                            {t('account.staff_note')}
                        </AlertTitle>
                    </Alert>
                )}
            </div>
        </>
    );
}
