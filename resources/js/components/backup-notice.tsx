import { usePage } from '@inertiajs/react';
import { CloudOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLiveReload } from '@/hooks/use-live-reload';

type Notice = App.DataTransferObjects.Output.BackupNoticeData;

/**
 * The failed-backup banner under the app-shell header, on every page (PRD 03
 * D3-42, design-system.md DS-36, T-026): only for users with "See backup
 * status", while the last backup failed or a copy waits to be uploaded. It
 * shows and hides live when a backup result is saved (TDR-018).
 */
export function BackupNotice() {
    const { backupStatus, backupNotice } = usePage().props;

    if (!backupStatus) {
        return null;
    }

    return <BackupNoticeLive notice={backupNotice} />;
}

function BackupNoticeLive({ notice }: { notice: Notice | null }) {
    useLiveReload(
        'backup-status',
        ['.backup.status_changed'],
        ['backupNotice'],
    );

    return notice === null ? null : <BackupNoticeBar notice={notice} />;
}

function BackupNoticeBar({ notice }: { notice: Notice }) {
    const { t } = useTranslation();

    const clock = t(
        notice.isPm ? 'navigation.backup.pm' : 'navigation.backup.am',
        {
            time: notice.time,
        },
    );
    const time = notice.isToday
        ? t('navigation.backup.today', { time: clock })
        : t('navigation.backup.on_date', {
              // Isolated as LTR (U+2066 … U+2069): inside the Arabic
              // sentence the browser would draw it as 20-12-2026 (DS-36).
              date: `\u2066${notice.date}\u2069`,
              time: clock,
          });

    return (
        <div
            role="status"
            className="flex items-center gap-2.5 bg-status-failed-backup px-4 py-2.5 text-sm font-medium text-status-failed-backup-foreground"
            data-test="backup-notice"
            data-upload-waiting={notice.uploadWaiting}
        >
            <CloudOff aria-hidden="true" className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
                {notice.uploadWaiting
                    ? t('navigation.backup.upload_waiting')
                    : t('navigation.backup.failed', { time })}
            </span>
        </div>
    );
}
