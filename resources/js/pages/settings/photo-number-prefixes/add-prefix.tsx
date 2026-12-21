import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/photo-number-prefixes';
import type { Prefix } from './types';

/** Adding a prefix: any characters, but unique (D2-40). */
export function AddPrefix({ prefixes }: { prefixes: Prefix[] }) {
    const { t } = useTranslation();
    const form = useForm({ value: '' });
    const typed = form.data.value.trim();
    const duplicate =
        typed !== '' && prefixes.some((prefix) => prefix.value === typed);
    const error = duplicate
        ? t('settings.prefixes.duplicate')
        : form.errors.value;

    function add(event: FormEvent): void {
        event.preventDefault();

        // Empty or already there: nothing happens (Settings design).
        if (typed === '' || duplicate) {
            return;
        }

        form.post(store().url, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <form onSubmit={add} className="flex flex-col gap-2" data-test="add">
            <Label htmlFor="prefix-new">{t('settings.prefixes.add')}</Label>
            <div className="flex flex-wrap gap-2">
                <Input
                    id="prefix-new"
                    dir="ltr"
                    className="max-w-[280px] font-mono"
                    placeholder="IMG_"
                    value={form.data.value}
                    onChange={(event) =>
                        form.setData('value', event.target.value)
                    }
                    aria-invalid={error !== undefined}
                />
                <Button type="submit" disabled={form.processing}>
                    <Plus aria-hidden="true" />
                    {t('settings.prefixes.add_button')}
                </Button>
            </div>
            <InputError message={error} />
            <span className="text-xs text-muted-foreground">
                {t('settings.prefixes.add_hint')}
            </span>
        </form>
    );
}
