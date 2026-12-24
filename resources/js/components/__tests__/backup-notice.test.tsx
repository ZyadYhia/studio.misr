import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { BackupNotice } from '@/components/backup-notice';
import { showLanguage } from '@/lib/i18n';

/*
 * The failed-backup banner (T-026, design-system.md DS-36). The shared props
 * and the live hook are mocked; the live update itself is covered by
 * Playwright against Reverb.
 */

type Notice = App.DataTransferObjects.Output.BackupNoticeData;

const props = vi.hoisted(() => ({
    value: {} as { backupStatus: boolean; backupNotice: Notice | null },
}));
const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));
vi.mock('@inertiajs/react', () => ({
    usePage: () => ({ props: props.value }),
}));

const failedToday: Notice = {
    uploadWaiting: false,
    date: '2026-12-23',
    time: '3:00',
    isPm: false,
    isToday: true,
};

describe('BackupNotice', () => {
    beforeEach(() => {
        useLiveReload.mockClear();
        showLanguage('ar');
    });

    it.each([
        [
            'ar',
            'فشلت آخر نسخة احتياطية (اليوم 3:00 ص). سيعيد النظام المحاولة تلقائيًا.',
        ],
        [
            'en',
            'The last backup failed (today 3:00 AM). The system will try again automatically.',
        ],
    ] as const)(
        "shows the failed text with today's time (%s)",
        (language, text) => {
            showLanguage(language);
            props.value = { backupStatus: true, backupNotice: failedToday };
            render(<BackupNotice />);

            const notice = screen.getByRole('status');

            expect(notice).toHaveTextContent(text);
            expect(notice).toHaveClass(
                'bg-status-failed-backup',
                'text-status-failed-backup-foreground',
            );
            expect(notice.querySelector('svg.lucide-cloud-off')).not.toBeNull();
        },
    );

    it.each([
        [
            'ar',
            'فشلت آخر نسخة احتياطية (\u20662026-12-20\u2069 2:05 م). سيعيد النظام المحاولة تلقائيًا.',
        ],
        [
            'en',
            'The last backup failed (\u20662026-12-20\u2069 2:05 PM). The system will try again automatically.',
        ],
    ] as const)('shows the date for an earlier day (%s)', (language, text) => {
        showLanguage(language);
        props.value = {
            backupStatus: true,
            backupNotice: {
                ...failedToday,
                date: '2026-12-20',
                time: '2:05',
                isPm: true,
                isToday: false,
            },
        };
        render(<BackupNotice />);

        expect(screen.getByRole('status')).toHaveTextContent(text);
    });

    it.each([
        [
            'ar',
            'آخر نسخة احتياطية اتعملت على الجهاز لكن لسه ما اترفعتش على Google Drive. هتترفع تلقائيًا لما الإنترنت يرجع.',
        ],
        [
            'en',
            'The last backup was made on this computer but is not uploaded to Google Drive yet. It uploads automatically when the internet is back.',
        ],
    ] as const)('shows the upload-waiting text (%s)', (language, text) => {
        showLanguage(language);
        props.value = {
            backupStatus: true,
            backupNotice: { ...failedToday, uploadWaiting: true },
        };
        render(<BackupNotice />);

        expect(screen.getByRole('status')).toHaveTextContent(text);
    });

    it('listens for backup results and shows nothing while there is no notice', () => {
        props.value = { backupStatus: true, backupNotice: null };
        render(<BackupNotice />);

        expect(screen.queryByTestId('backup-notice')).toBeNull();
        expect(useLiveReload).toHaveBeenCalledWith(
            'backup-status',
            ['.backup.status_changed'],
            ['backupNotice'],
        );
    });

    it('shows nothing and joins no channel without "See backup status"', () => {
        props.value = { backupStatus: false, backupNotice: null };
        render(<BackupNotice />);

        expect(screen.queryByTestId('backup-notice')).toBeNull();
        expect(useLiveReload).not.toHaveBeenCalled();
    });
});
