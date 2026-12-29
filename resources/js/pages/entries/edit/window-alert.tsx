import { Info, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { minutes, useSecondsSince } from '@/hooks/use-seconds-since';
import { cn } from '@/lib/utils';
import type { EditedEntry } from './types';

/**
 * Until when the user may change the entry, counting down; when the time runs
 * out on the open screen it says so and the fields stay open (PRD 02 D2-59 b,
 * c, j – l).
 */
export function WindowAlert({ entry }: { entry: EditedEntry }) {
    const { t } = useTranslation();
    const seconds =
        (entry.secondsLeft ?? 0) -
        useSecondsSince(entry, entry.secondsLeft !== null);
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
