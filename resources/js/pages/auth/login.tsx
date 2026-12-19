import { Form, Head } from '@inertiajs/react';
import { Lock, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    users: App.DataTransferObjects.Output.LoginUserData[];
};

/**
 * Log in (PRD 03 D3-16, D3-20; TDR-009): pick a name from the list of active
 * accounts (the super admin is never listed) or type a username, then the PIN
 * or password in one field. Wrong details and the 3-minute lock show as an
 * Alert above the form (design-system.md DS-28, DS-13); a field's own
 * message stays under it.
 */
export default function Login({ users }: Props) {
    const { t } = useTranslation();
    const [typing, setTyping] = useState(users.length === 0);

    return (
        <>
            <Head title={t('auth.login.title')} />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                resetOnError={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => {
                    // Wrong details and the lock (D3-27) come back under
                    // their own keys, apart from the fields' messages.
                    return (
                        <>
                            {errors.failed !== undefined && (
                                <Alert
                                    variant="destructive"
                                    data-test="login-failed"
                                >
                                    <TriangleAlert />
                                    <AlertTitle className="line-clamp-none">
                                        {errors.failed}
                                    </AlertTitle>
                                </Alert>
                            )}
                            {errors.locked !== undefined && (
                                <Alert
                                    className="border-transparent bg-status-locked-account text-status-locked-account-foreground"
                                    data-test="login-locked"
                                >
                                    <Lock />
                                    <AlertTitle className="line-clamp-none">
                                        {errors.locked}
                                    </AlertTitle>
                                </Alert>
                            )}
                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    {typing ? (
                                        <>
                                            <Label htmlFor="username">
                                                {t('auth.login.username')}
                                            </Label>
                                            <Input
                                                id="username"
                                                type="text"
                                                name="username"
                                                dir="ltr"
                                                required
                                                autoFocus
                                                autoComplete="username"
                                                autoCapitalize="none"
                                            />
                                        </>
                                    ) : (
                                        <>
                                            <Label htmlFor="username-select">
                                                {t('auth.login.name')}
                                            </Label>
                                            <Select name="username" required>
                                                <SelectTrigger
                                                    id="username-select"
                                                    className="w-full"
                                                    data-test="username-select"
                                                >
                                                    <SelectValue
                                                        placeholder={t(
                                                            'auth.login.choose_name',
                                                        )}
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {users.map((user) => (
                                                        <SelectItem
                                                            key={user.username}
                                                            value={
                                                                user.username
                                                            }
                                                        >
                                                            {user.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </>
                                    )}
                                    <InputError message={errors.username} />
                                    {users.length > 0 && (
                                        <button
                                            type="button"
                                            className="justify-self-start text-sm text-muted-foreground underline underline-offset-4"
                                            onClick={() => setTyping(!typing)}
                                            data-test="toggle-username-mode"
                                        >
                                            {typing
                                                ? t(
                                                      'auth.login.choose_from_list',
                                                  )
                                                : t('auth.login.type_username')}
                                        </button>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password">
                                        {t('auth.login.secret')}
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        dir="ltr"
                                        required
                                        autoComplete="current-password"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <Button
                                    type="submit"
                                    className="mt-2 w-full"
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing && <Spinner />}
                                    {t('auth.login.submit')}
                                </Button>
                            </div>
                        </>
                    );
                }}
            </Form>
        </>
    );
}

// Translation keys, translated by the auth layout.
Login.layout = {
    title: 'auth.login.title',
    description: 'auth.login.description',
};
