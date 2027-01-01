import { Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    actionLabel,
    badgeClass,
    subjectLabel,
    whoLabel,
    whoRole,
} from './labels';
import type { ActivityRow } from './types';

/**
 * The history rows (PRD 03 D3-24, D3-53): time, user, action, subject and
 * device, with a details button. At phone width each row stacks and the
 * device column is hidden, as the design shows.
 */
export function ActivityTable({
    rows,
    selectedId,
    onToggle,
}: {
    rows: ActivityRow[];
    selectedId: number | null;
    onToggle: (row: ActivityRow) => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full text-sm max-md:block">
                <thead className="text-xs text-muted-foreground max-md:hidden">
                    <tr>
                        <Th>{t('activity.columns.when')}</Th>
                        <Th>{t('activity.columns.who')}</Th>
                        <Th>{t('activity.columns.action')}</Th>
                        <Th>{t('activity.columns.subject')}</Th>
                        <Th>{t('activity.columns.device')}</Th>
                        <th className="px-4 py-2.5">
                            <span className="sr-only">
                                {t('activity.details.button')}
                            </span>
                        </th>
                    </tr>
                </thead>
                <tbody className="max-md:block">
                    {rows.length === 0 && (
                        <tr className="max-md:block">
                            <td
                                colSpan={6}
                                className="px-4 py-6 text-center text-muted-foreground max-md:block"
                                data-test="activity-empty"
                            >
                                {t('activity.empty')}
                            </td>
                        </tr>
                    )}
                    {rows.map((row) => (
                        <ActivityTableRow
                            key={row.id}
                            row={row}
                            open={row.id === selectedId}
                            onToggle={() => onToggle(row)}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Th({ children }: { children: string }) {
    return <th className="px-4 py-2.5 text-start font-medium">{children}</th>;
}

function ActivityTableRow({
    row,
    open,
    onToggle,
}: {
    row: ActivityRow;
    open: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();

    return (
        <tr
            className={cn(
                'border-t align-middle max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3.5 max-md:gap-y-1.5 max-md:px-3.5 max-md:py-3 max-md:first:border-t-0 md:hover:bg-muted',
                open &&
                    'md:bg-brand-50 md:hover:bg-brand-50 md:dark:bg-brand-950/60 md:dark:hover:bg-brand-950/60',
            )}
            data-test={`activity-${row.id}`}
        >
            <td className="px-4 py-3 max-md:block max-md:flex-[1_1_100%] max-md:p-0">
                <div className="flex flex-col">
                    <span className="font-semibold tabular-nums" dir="ltr">
                        {row.time}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {row.isToday ? t('activity.today') : row.date}
                    </span>
                </div>
            </td>
            <td className="px-4 py-3 max-md:block max-md:p-0">
                <div className="flex flex-col md:min-w-24">
                    <span className="font-semibold">{whoLabel(t, row)}</span>
                    <span className="text-xs wrap-anywhere text-muted-foreground">
                        {whoRole(t, row)}
                    </span>
                </div>
            </td>
            <td className="px-4 py-3 max-md:block max-md:p-0">
                <Badge
                    variant="outline"
                    className={badgeClass(row.group)}
                    data-test="activity-action"
                >
                    {actionLabel(t, row.action)}
                </Badge>
            </td>
            <td className="px-4 py-3 max-md:block max-md:p-0">
                <div className="flex flex-col items-start gap-0.5 md:min-w-32">
                    <span className="wrap-anywhere">
                        {subjectLabel(t, row)}
                    </span>
                    {row.photoNumbers.map((number, index) => (
                        <span
                            key={index}
                            className="inline-flex h-[22px] items-center rounded-md border bg-muted px-2 font-mono text-xs"
                            dir="ltr"
                        >
                            {number}
                        </span>
                    ))}
                </div>
            </td>
            <td className="px-4 py-3 max-md:hidden">
                <div className="flex flex-col">
                    <span className="font-mono text-sm" dir="ltr">
                        {row.account ?? '—'}
                    </span>
                    <span
                        className="text-xs text-muted-foreground tabular-nums"
                        dir="ltr"
                    >
                        {row.ip ?? '—'}
                    </span>
                </div>
            </td>
            <td className="px-4 py-3 text-end whitespace-nowrap max-md:block max-md:flex-[1_1_100%] max-md:p-0 max-md:text-start">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggle}
                    aria-pressed={open}
                    className="max-md:w-full"
                    data-test="activity-details-button"
                >
                    <Eye aria-hidden="true" />
                    {t('activity.details.button')}
                </Button>
            </td>
        </tr>
    );
}
