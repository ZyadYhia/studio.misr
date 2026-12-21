import { Head, router, usePage } from '@inertiajs/react';
import { Ban, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { useLiveReload } from '@/hooks/use-live-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { destroy } from '@/routes/photo-number-prefixes';
import { AddPrefix } from './add-prefix';
import { DeletePrefixDialog } from './delete-prefix-dialog';
import { EditRow } from './edit-row';
import { PrefixRow } from './prefix-row';
import type { Prefix } from './types';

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

    function startEdit(prefix: Prefix): void {
        setLastRefused(false);
        setEditing(prefix.id);
    }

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
                                    <PrefixRow
                                        key={prefix.id}
                                        prefix={prefix}
                                        onEdit={() => startEdit(prefix)}
                                        onDelete={() => askDelete(prefix)}
                                    />
                                ),
                            )}
                        </ul>
                    )}

                    <AddPrefix prefixes={prefixes} />
                </div>
            </section>

            <DeletePrefixDialog
                prefix={deleting}
                open={deleteOpen}
                removing={removing}
                onClose={() => setDeleteOpen(false)}
                onConfirm={confirmDelete}
            />
        </>
    );
}
