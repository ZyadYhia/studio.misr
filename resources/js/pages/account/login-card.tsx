import { useForm } from '@inertiajs/react';
import { Check, KeyRound, Lock } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { update } from '@/routes/account/login';
import { AccountCard, SavedNote } from './card';

type Props = {
    account: App.DataTransferObjects.Output.OwnAccountData;
};

type Method = App.Enums.LoginMethod;

/** TDR-009: a PIN is 4 English digits; a password at most 255 characters. */
const MAX_LENGTH: Record<Method, number> = { pin: 4, password: 255 };

/**
 * «طريقة الدخول» / "Login method": a PIN or (super admin and studio owner
 * only) a password, typed twice; the one saved is asked at the next login
 * (PRD 03 D3-18, D3-30, D3-60, TDR-009).
 */
export function LoginCard({ account }: Props) {
    const { t } = useTranslation();
    const [saved, setSaved] = useState(false);
    const form = useForm<{
        method: Method;
        secret: string;
        secret_confirmation: string;
    }>({
        method: account.canUsePassword ? account.loginMethod : 'pin',
        secret: '',
        secret_confirmation: '',
    });
    const pin = form.data.method === 'pin';

    function choose(method: string): void {
        // Clicking the chosen option again leaves it chosen.
        if (method !== 'pin' && method !== 'password') {
            return;
        }

        setSaved(false);
        form.clearErrors();
        form.setData({ method, secret: '', secret_confirmation: '' });
    }

    function save(event: FormEvent): void {
        event.preventDefault();
        setSaved(false);

        form.put(update().url, {
            errorBag: 'login',
            preserveScroll: true,
            onSuccess: () => {
                form.reset('secret', 'secret_confirmation');
                setSaved(true);
            },
        });
    }

    const field = {
        dir: 'ltr' as const,
        type: 'password',
        className: 'font-mono',
        inputMode: pin ? ('numeric' as const) : ('text' as const),
        maxLength: MAX_LENGTH[form.data.method],
        placeholder: pin ? '••••' : undefined,
        autoComplete: 'new-password',
    };

    return (
        <AccountCard
            id="account-login"
            title={t('account.login.title')}
            description={t('account.login.description')}
        >
            <form onSubmit={save} className="flex flex-col gap-4" noValidate>
                <SegmentedControl
                    type="single"
                    value={form.data.method}
                    onValueChange={choose}
                    aria-label={t('account.login.title')}
                    className="self-start"
                >
                    <SegmentedItem value="pin" data-test="method-pin">
                        <Lock aria-hidden="true" />
                        {t('account.login.pin')}
                    </SegmentedItem>
                    {account.canUsePassword && (
                        <SegmentedItem
                            value="password"
                            data-test="method-password"
                        >
                            <KeyRound aria-hidden="true" />
                            {t('account.login.password')}
                        </SegmentedItem>
                    )}
                </SegmentedControl>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid content-start gap-2">
                        <Label htmlFor="account-secret">
                            {t(
                                pin
                                    ? 'account.login.new_pin'
                                    : 'account.login.new_password',
                            )}
                        </Label>
                        <Input
                            id="account-secret"
                            {...field}
                            value={form.data.secret}
                            onChange={(event) =>
                                form.setData('secret', event.target.value)
                            }
                            aria-invalid={form.errors.secret !== undefined}
                        />
                        <InputError
                            message={form.errors.secret ?? form.errors.method}
                        />
                    </div>
                    <div className="grid content-start gap-2">
                        <Label htmlFor="account-secret-confirmation">
                            {t(
                                pin
                                    ? 'account.login.confirm_pin'
                                    : 'account.login.confirm_password',
                            )}
                        </Label>
                        <Input
                            id="account-secret-confirmation"
                            {...field}
                            value={form.data.secret_confirmation}
                            onChange={(event) =>
                                form.setData(
                                    'secret_confirmation',
                                    event.target.value,
                                )
                            }
                            aria-invalid={
                                form.errors.secret_confirmation !== undefined
                            }
                        />
                        <InputError message={form.errors.secret_confirmation} />
                    </div>
                </div>
                <span className="text-xs text-muted-foreground">
                    {t(
                        pin
                            ? 'account.login.pin_hint'
                            : 'account.login.password_hint',
                    )}
                </span>

                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        type="submit"
                        disabled={form.processing}
                        data-test="save-login"
                    >
                        <Check aria-hidden="true" />
                        {t('account.login.save')}
                    </Button>
                    {saved && <SavedNote>{t('account.login.saved')}</SavedNote>}
                </div>
            </form>
        </AccountCard>
    );
}
