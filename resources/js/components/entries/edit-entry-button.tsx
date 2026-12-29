import { Link, usePage } from '@inertiajs/react';
import { Lock, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { minutes } from '@/hooks/use-seconds-since';
import { edit as editEntry } from '@/routes/entries';

type Props = {
    entryId: number;
    /** What the user may change on it; null for a user who never edits. */
    edit: App.DataTransferObjects.Output.EntryEditAccessData | null;
    /** How long ago the page got `edit` (useSecondsSince). */
    secondsSince: number;
    /** «التعديل لصاحب الاستوديو» in place of the button once it is gone. */
    sayLocked?: boolean;
    className?: string;
};

/**
 * «تعديل», only while the user can change something on the entry; its title
 * says how long is left (PRD 02 D2-4, D2-10, D2-59 a, b; design-system.md
 * DS-42, DS-44). The edit screen returns to this page as it is now.
 */
export function EditEntryButton({
    entryId,
    edit,
    secondsSince,
    sayLocked = false,
    className,
}: Props) {
    const { t } = useTranslation();
    const { url } = usePage();

    if (edit === null) {
        return null;
    }

    const dataLeft = (edit.dataSecondsLeft ?? 0) - secondsSince;
    const numberLeft = (edit.numberSecondsLeft ?? 0) - secondsSince;

    if (!edit.anyTime && dataLeft <= 0 && numberLeft <= 0) {
        return sayLocked ? (
            <span
                className="flex items-center gap-1 px-2 text-xs text-muted-foreground"
                title={t('edit_entry.open.locked_why')}
                data-test="edit-locked"
            >
                <Lock className="size-4" aria-hidden="true" />
                {t('edit_entry.open.locked')}
            </span>
        ) : null;
    }

    const title = edit.anyTime
        ? undefined
        : dataLeft > 0
          ? t('edit_entry.open.data_left', { count: minutes(dataLeft) })
          : t('edit_entry.open.number_left', { count: minutes(numberLeft) });

    return (
        <Button asChild variant="ghost" size="sm" className={className}>
            <Link
                href={editEntry.url(entryId, { query: { back: url } })}
                title={title}
                data-test="edit-entry"
            >
                <Pencil aria-hidden="true" />
                {t('edit_entry.open.edit')}
            </Link>
        </Button>
    );
}
