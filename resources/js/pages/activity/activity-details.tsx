import { ChevronRight, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    actionLabel,
    badgeClass,
    fieldLabel,
    valueLabel,
    whoLabel,
    whoRole,
} from './labels';
import type { ActivityRow } from './types';

/**
 * One row's details under the table (PRD 03 D3-24, D3-53): the old and new
 * values field by field, or «مخفي» for a mobile the user may not see (D3-61),
 * then the account, device, IP, browser and time.
 */
export function ActivityDetails({
    row,
    onClose,
}: {
    row: ActivityRow;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const full = `${row.date} ${row.time}`;

    return (
        <section
            className="rounded-xl border bg-card shadow-xs"
            aria-labelledby="activity-details-title"
            data-test="activity-details"
        >
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                    <h2
                        id="activity-details-title"
                        className="text-base font-semibold"
                    >
                        {t('activity.details.button')}
                    </h2>
                    <Badge variant="outline" className={badgeClass(row.group)}>
                        {actionLabel(t, row.action)}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                        <bdi>{whoLabel(t, row)}</bdi> ·{' '}
                        <bdi className="tabular-nums">{full}</bdi>
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={onClose}
                    aria-label={t('activity.details.close')}
                    data-test="activity-details-close"
                >
                    <X aria-hidden="true" />
                </Button>
            </div>
            <div className="grid gap-6 p-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                        {t('activity.details.changes')}
                    </span>
                    {row.changes.length === 0 ? (
                        <span className="text-sm text-muted-foreground">
                            {t('activity.details.no_changes')}
                        </span>
                    ) : (
                        row.changes.map((change) => (
                            <div
                                key={change.field}
                                className="flex flex-col gap-1"
                                data-test={`change-${change.field}`}
                            >
                                <span className="text-sm font-semibold">
                                    {fieldLabel(t, change.field)}
                                </span>
                                {change.hidden ? (
                                    <span
                                        className="text-sm text-muted-foreground"
                                        data-test="change-hidden"
                                    >
                                        {t('activity.details.hidden')}
                                    </span>
                                ) : (
                                    <div className="flex flex-wrap items-center gap-2 text-sm">
                                        <span
                                            className="min-w-0 wrap-anywhere text-muted-foreground line-through"
                                            data-test="change-old"
                                        >
                                            {valueLabel(t, change, change.old)}
                                        </span>
                                        <ChevronRight
                                            className="size-4 text-muted-foreground rtl:rotate-180"
                                            aria-hidden="true"
                                        />
                                        <span
                                            className="min-w-0 font-semibold wrap-anywhere"
                                            data-test="change-new"
                                        >
                                            {valueLabel(t, change, change.new)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                    <Item label={t('activity.details.account')}>
                        {row.userName === null
                            ? whoLabel(t, row)
                            : `${whoLabel(t, row)} (${whoRole(t, row)})`}
                    </Item>
                    <Item label={t('activity.details.device')}>
                        <span className="font-mono" dir="ltr">
                            {row.account ?? '—'}
                        </span>
                    </Item>
                    <Item label={t('activity.details.ip')}>
                        <span className="tabular-nums" dir="ltr">
                            {row.ip ?? '—'}
                        </span>
                    </Item>
                    <Item label={t('activity.details.browser')} plain>
                        <span className="break-all tabular-nums" dir="ltr">
                            {row.userAgent ?? '—'}
                        </span>
                    </Item>
                    <Item label={t('activity.details.at')}>
                        <span className="tabular-nums" dir="ltr">
                            {full}
                        </span>
                    </Item>
                </dl>
            </div>
        </section>
    );
}

function Item({
    label,
    plain = false,
    children,
}: {
    label: string;
    plain?: boolean;
    children: ReactNode;
}) {
    return (
        <>
            <dt className="text-muted-foreground">{label}</dt>
            <dd
                className={cn(
                    'min-w-0 wrap-anywhere',
                    plain ? 'font-normal' : 'font-semibold',
                )}
            >
                {children}
            </dd>
        </>
    );
}
