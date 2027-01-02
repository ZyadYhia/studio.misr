import { Info, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { minutes, useSecondsSince } from '@/hooks/use-seconds-since';
import { cn } from '@/lib/utils';
import type { EditedEntry } from './types';

/**
 * Until when the user may change the entry, counting down; when the time runs
 * out on the open screen it says so and the fields stay open (PRD 02 D2-59 b,
 * c, j – l). How long is left comes from the latest data, also when the
 * fields didn't start again with it: after the browser's Back button the
 * screen starts from an old copy (T-051).
 *
 * @param entry  The entry the fields started from.
 * @param latest The entry as the server last sent it.
 */
export function WindowAlert({
    entry,
    latest,
}: {
    entry: EditedEntry;
    latest: EditedEntry;
}) {
    const { t } = useTranslation();
    const since = useSecondsSince(latest, latest.secondsLeft !== null);
    // Another time by now means the one the sentence names is over.
    const sameTime =
        latest.window === entry.window && latest.closesAt === entry.closesAt;
    const seconds = sameTime ? (latest.secondsLeft ?? 0) - since : 0;
    const locked = !entry.canEditData;
    const Icon = locked ? Lock : Info;

    return (
        <Alert
            role="status"
            className={cn(
                'rounded-[10px]',
                locked
                    ? 'border-0 bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground'
                    : 'bg-card',
            )}
            data-test="edit-window"
        >
            <Icon aria-hidden="true" />
            <AlertDescription className="text-current">
                {t(`edit_entry.window.${entry.window}`, {
                    time: entry.closesAt,
                    left:
                        seconds > 0
                            ? t('edit_entry.window.left', {
                                  count: minutes(seconds),
                              })
                            : t('edit_entry.window.time_up'),
                })}
            </AlertDescription>
        </Alert>
    );
}
