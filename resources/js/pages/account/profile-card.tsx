import { useForm } from '@inertiajs/react';
import { Check } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { update } from '@/routes/account/profile';
import { AccountCard, SavedNote } from './card';

type Props = {
    account: App.DataTransferObjects.Output.OwnAccountData;
};

/**
 * «البيانات» / "Details": the user's own name and username (PRD 03 D3-33),
 * with the accounts screen's rules (TDR-009).
 */
export function ProfileCard({ account }: Props) {
    const { t } = useTranslation();
    const [saved, setSaved] = useState(false);
    const form = useForm({ name: account.name, username: account.username });

    function save(event: FormEvent): void {
        event.preventDefault();
        setSaved(false);

        form.patch(update().url, {
            errorBag: 'profile',
            preserveScroll: true,
            onSuccess: (page) => {
                // Show what was saved: the server trims both and lowercases
                // the username (TDR-009).
                const { name, username } = (page.props as unknown as Props)
                    .account;

                form.setDefaults({ name, username });
                form.setData({ name, username });
                setSaved(true);
            },
        });
    }

    return (
        <AccountCard id="account-profile" title={t('account.profile.title')}>
            <form onSubmit={save} className="flex flex-col gap-4" noValidate>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid content-start gap-2">
                        <Label htmlFor="account-name">
                            {t('account.profile.name')}
                        </Label>
                        <Input
                            id="account-name"
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            aria-invalid={form.errors.name !== undefined}
                        />
                        <InputError message={form.errors.name} />
                        <span className="text-xs text-muted-foreground">
                            {t('account.profile.name_hint')}
                        </span>
                    </div>
                    <div className="grid content-start gap-2">
                        <Label htmlFor="account-username">
                            {t('account.profile.username')}
                        </Label>
                        <Input
                            id="account-username"
                            dir="ltr"
                            className="font-mono"
                            autoComplete="username"
                            value={form.data.username}
                            onChange={(event) =>
                                form.setData('username', event.target.value)
                            }
                            aria-invalid={form.errors.username !== undefined}
                        />
                        <InputError message={form.errors.username} />
                        <span className="text-xs text-muted-foreground">
                            {t('account.profile.username_hint')}
                        </span>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        type="submit"
                        disabled={form.processing}
                        data-test="save-profile"
                    >
                        <Check aria-hidden="true" />
                        {t('account.profile.save')}
                    </Button>
                    {saved && <SavedNote>{t('account.saved')}</SavedNote>}
                </div>
            </form>
        </AccountCard>
    );
}
