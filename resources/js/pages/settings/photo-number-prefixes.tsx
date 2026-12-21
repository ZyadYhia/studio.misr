import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Ban, Pencil, Plus, Star, Trash2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import { Alert, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLiveReload } from '@/hooks/use-live-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import {
    defaultMethod as makeDefault,
    destroy,
    store,
    update,
} from '@/routes/photo-number-prefixes';

type Prefix = App.DataTransferObjects.Output.PhotoNumberPrefixData;

type Props = {
    prefixes: Prefix[];
};

/**
 * Settings: the photo number prefixes (PRD 02 D2-19, D2-22 – D2-26,
 * D2-38 – D2-40; Settings design; design-system.md DS-32). Owner and super
 * admin only; the server checks every rule again.
 */
export default function PhotoNumberPrefixes({ prefixes }: Props) {
    const { t } = useTranslation();
    const errors = usePage().props.errors as Record<string, string>;
    const [editing, setEditing] = useState<number | null>(null);
    // The prefix stays set while the dialog fades out, so its title keeps
    // the value; `deleteOpen` opens and closes it.
    const [deleting, setDeleting] = useState<Prefix | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [lastRefused, setLastRefused] = useState(false);

    usePageTitleBreadcrumb(t('settings.title'));

    // Another screen's change reloads the list (TDR-018).
    useLiveReload('settings', ['.prefixes.changed'], ['prefixes']);

    const noDefault = !prefixes.some((prefix) => prefix.isDefault);
    const lastError = lastRefused || errors.last !== undefined;

    function askDelete(prefix: Prefix): void {
        // At least one prefix must always exist (D2-39).
        if (prefixes.length <= 1) {
            setLastRefused(true);

            return;
        }

        setLastRefused(false);
        setDeleting(prefix);
        setDeleteOpen(true);
    }

    function confirmDelete(): void {
        // One request per confirmation: a second click waits for the first.
        if (deleting === null || removing) {
            return;
        }

        // A live reload can interrupt the request (Inertia then calls only
        // onCancel); either way the dialog closes and the list shows the result.
        const done = (): void => {
            setRemoving(false);
            setDeleteOpen(false);
        };

        setRemoving(true);
        router.delete(destroy(deleting.id).url, {
            preserveScroll: true,
            onCancel: done,
            onFinish: done,
        });
    }

    return (
        <>
            <Head title={t('settings.title')} />

            <section
                aria-labelledby="settings-prefixes"
                className="rounded-xl border bg-card text-card-foreground shadow-xs"
                data-test="prefixes"
            >
                <div className="flex flex-col gap-0.5 border-b px-5 py-4">
                    <h2
                        id="settings-prefixes"
                        className="text-base font-semibold"
                    >
                        {t('settings.prefixes.title')}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {t('settings.prefixes.description')}
                    </p>
                </div>

                <div className="flex flex-col gap-4 p-5">
                    {noDefault && (
                        <Alert
                            role="status"
                            className="border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
                            data-test="no-default"
                        >
                            <TriangleAlert />
                            <AlertTitle className="line-clamp-none font-normal">
                                {t('settings.prefixes.no_default')}
                            </AlertTitle>
                        </Alert>
                    )}

                    {lastError && (
                        <Alert variant="destructive" data-test="last-prefix">
                            <Ban />
                            <AlertTitle className="line-clamp-none font-normal">
                                {t('settings.prefixes.last')}
                            </AlertTitle>
                        </Alert>
                    )}

                    {prefixes.length > 0 && (
                        <ul className="rounded-[10px] border">
                            {prefixes.map((prefix) =>
                                editing === prefix.id ? (
                                    <EditRow
                                        key={prefix.id}
                                        prefix={prefix}
                                        onDone={() => setEditing(null)}
                                    />
                                ) : (
                                    <li
                                        key={prefix.id}
                                        className="flex flex-wrap items-center gap-3 border-b px-4 py-3 last:border-b-0"
                                        data-test="prefix-row"
                                    >
                                        <PrefixValue value={prefix.value} />
                                        {prefix.isDefault && (
                                            <span
                                                className="inline-flex items-center gap-1 rounded-full bg-status-printed px-2 py-0.5 text-xs font-medium text-status-printed-foreground"
                                                data-test="default-badge"
                                            >
                                                <Star
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                {t('settings.prefixes.default')}
                                            </span>
                                        )}
                                        <div className="ms-auto flex flex-wrap items-center gap-1">
                                            {!prefix.isDefault && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        router.put(
                                                            makeDefault(
                                                                prefix.id,
                                                            ).url,
                                                            {},
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                >
                                                    <Star aria-hidden="true" />
                                                    {t(
                                                        'settings.prefixes.make_default',
                                                    )}
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    setLastRefused(false);
                                                    setEditing(prefix.id);
                                                }}
                                            >
                                                <Pencil aria-hidden="true" />
                                                {t('settings.prefixes.edit')}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    askDelete(prefix)
                                                }
                                            >
                                                <Trash2 aria-hidden="true" />
                                                {t('settings.prefixes.delete')}
                                            </Button>
                                        </div>
                                    </li>
                                ),
                            )}
                        </ul>
                    )}

                    <AddPrefix prefixes={prefixes} />
                </div>
            </section>

            <AlertDialog
                open={deleteOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteOpen(false);
                    }
                }}
            >
                <AlertDialogContent data-test="delete-dialog">
                    <div className="flex items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-failed-backup text-status-failed-backup-foreground">
                            <TriangleAlert
                                className="size-5"
                                aria-hidden="true"
                            />
                        </span>
                        <div className="flex flex-col gap-1.5">
                            <AlertDialogTitle className="text-base">
                                {t('settings.prefixes.delete_title', {
                                    value: deleting?.value ?? '',
                                })}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                {t('settings.prefixes.delete_description')}
                            </AlertDialogDescription>
                        </div>
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t('settings.prefixes.cancel')}
                        </AlertDialogCancel>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={removing}
                            data-test="confirm-delete"
                        >
                            <Trash2 aria-hidden="true" />
                            {t('settings.prefixes.delete')}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

/** A prefix as the camera writes it: monospace, always left to right. */
function PrefixValue({ value }: { value: string }) {
    return (
        <span
            dir="ltr"
            className="inline-flex h-8 items-center rounded-md bg-muted px-3 font-mono text-base font-semibold"
            data-test="prefix-value"
        >
            {value}
        </span>
    );
}

/** Changing a prefix's value in its row (D2-24; DS-32 for a duplicate). */
function EditRow({ prefix, onDone }: { prefix: Prefix; onDone: () => void }) {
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

/** Adding a prefix: any characters, but unique (D2-40). */
function AddPrefix({ prefixes }: { prefixes: Prefix[] }) {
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
