import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { update } from '@/routes/photo-number-prefixes';
import type { Prefix } from './types';

type Props = {
    prefix: Prefix;
    onDone: () => void;
};

/** Changing a prefix's value in its row (D2-24; DS-32 for a duplicate). */
export function EditRow({ prefix, onDone }: Props) {
    const { t } = useTranslation();
    const form = useForm({ value: prefix.value });
    const inputId = `prefix-edit-${prefix.id}`;

    function save(event: FormEvent): void {
        event.preventDefault();

        // An empty value keeps the old one (Settings design).
        if (form.data.value.trim() === '') {
            onDone();

            return;
        }

        form.patch(update(prefix.id).url, {
            errorBag: 'edit',
            preserveScroll: true,
            onSuccess: onDone,
        });
    }

    return (
        <li className="border-b px-4 py-3 last:border-b-0">
            <form
                onSubmit={save}
                className="flex flex-wrap items-center gap-3"
                data-test="edit-row"
            >
                <Label htmlFor={inputId} className="sr-only">
                    {t('settings.prefixes.edit')}
                </Label>
                <Input
                    id={inputId}
                    dir="ltr"
                    className="max-w-[220px] font-mono"
                    value={form.data.value}
                    onChange={(event) =>
                        form.setData('value', event.target.value)
                    }
                    aria-invalid={form.errors.value !== undefined}
                    autoFocus
                />
                <Button type="submit" size="sm" disabled={form.processing}>
                    {t('settings.prefixes.save')}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onDone}
                >
                    {t('settings.prefixes.cancel')}
                </Button>
                {form.errors.value !== undefined && (
                    <InputError
                        message={form.errors.value}
                        className="basis-full"
                    />
                )}
                <span className="basis-full text-xs text-muted-foreground">
                    {t('settings.prefixes.edit_hint')}
                </span>
            </form>
        </li>
    );
}
