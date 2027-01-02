import { Head, usePage } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SavedAlert } from '@/components/entries/form-alerts';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useLiveReload } from '@/hooks/use-live-reload';
import { useNewDayReload } from '@/hooks/use-new-day-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import { index as search } from '@/routes/search';
import { EditForm } from './edit-form';
import { EntryHeader } from './entry-header';
import type { Outcome, Props } from './types';
import { WindowAlert } from './window-alert';

/** «تم حفظ التعديلات» stays this long (PRD 02 D2-59 d). */
const MESSAGE_MS = 5000;

/**
 * «تعديل بيانات عميل»: the entry's data, photo numbers, number of photos and
 * print status, each open to whoever may change it (PRD 02 D2-4, D2-10,
 * D2-35 – D2-37, D2-43, D2-44, D2-59; design: Tablet artboard, "edit"
 * context, DS-44, T-014). Live.
 */
export default function EditEntry({
    entry,
    prefixes,
    photoNumbersToday,
    canViewHistory,
    backUrl,
    ...abilities
}: Props) {
    const { t } = useTranslation();
    const { navigation } = usePage().props;
    const title = t('edit_entry.title');
    // The entry the fields started from, and how many times they started
    // again: a new number starts the form again.
    const [shown, setShown] = useState({ entry, start: 0 });
    const [notice, setNotice] = useState<'saved' | 'changed' | null>(null);
    const [saving, setSaving] = useState(false);
    const latest = useRef(entry);

    useLayoutEffect(() => {
        latest.current = entry;
    }, [entry]);

    useEffect(() => {
        if (notice !== 'saved') {
            return;
        }

        const timer = window.setTimeout(() => setNotice(null), MESSAGE_MS);

        return () => window.clearTimeout(timer);
    }, [notice, shown]);

    usePageTitleBreadcrumb(
        title,
        navigation?.screens.includes('search.index')
            ? {
                  title: t('navigation.screens.search'),
                  href: search.url(),
              }
            : undefined,
    );
    useLiveReload(
        'entries',
        ['.entry.updated', '.photo_number.added', '.print_status.changed'],
        ['entry'],
        0,
        entry.id,
    );

    // Someone else saved: their version shows at once and what was typed is
    // dropped (D2-59 e). During a save its own answer decides.
    if (!saving && entry.print.version > shown.entry.print.version) {
        setShown({ entry, start: shown.start + 1 });
        setNotice('changed');
    }

    function finish(outcome: Outcome): void {
        const now = latest.current;

        setShown(({ start }) => ({ entry: now, start: start + 1 }));
        setNotice(outcome === 'time_over' ? null : outcome);
    }

    return (
        <>
            <Head title={title} />
            {abilities.mayAddNumbers && <AddNumberLiveUpdates />}

            <div
                className="mx-auto flex w-full max-w-[900px] flex-col gap-5 p-6"
                data-test="edit-entry"
            >
                <EntryHeader
                    title={title}
                    entry={shown.entry}
                    canViewHistory={canViewHistory}
                />
                <WindowAlert entry={shown.entry} latest={entry} />

                {notice === 'changed' && (
                    <Alert
                        className="rounded-[10px] border-0 bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground"
                        data-test="entry-changed"
                    >
                        <TriangleAlert aria-hidden="true" />
                        <AlertTitle className="line-clamp-none font-bold">
                            {t('edit_entry.changed.title')}
                        </AlertTitle>
                        <AlertDescription className="text-current">
                            {t('edit_entry.changed.text')}
                        </AlertDescription>
                    </Alert>
                )}
                {notice === 'saved' && (
                    <SavedAlert message={t('edit_entry.saved')} />
                )}

                <EditForm
                    key={shown.start}
                    entry={shown.entry}
                    prefixes={prefixes}
                    photoNumbersToday={photoNumbersToday}
                    backUrl={backUrl}
                    saving={saving}
                    onSaving={setSaving}
                    onOutcome={finish}
                    {...abilities}
                />
            </div>
        </>
    );
}

/**
 * Today's photo numbers, for the duplicate warning (PRD 02 D2-50), and the
 * prefixes: only for users with "Add photo number", who get the first and may
 * join the settings channel of the second (TDR-018).
 */
function AddNumberLiveUpdates() {
    useLiveReload(
        'entries',
        ['.entry.created', '.photo_number.added', '.entry.updated'],
        ['photoNumbersToday'],
    );
    useNewDayReload(['photoNumbersToday']);
    useLiveReload('settings', ['.prefixes.changed'], ['prefixes']);

    return null;
}
