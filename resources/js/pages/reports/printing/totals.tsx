import { useTranslation } from 'react-i18next';
import type { Report } from './types';

/**
 * The photos printed in the period, in total and per account (PRD 02 D2-34,
 * D2-58 a, d; design-system.md DS-43).
 */
export function Totals({ total, staff }: Pick<Report, 'total' | 'staff'>) {
    const { t } = useTranslation();
    // The highest count comes first; its bar is full.
    const highest = staff[0]?.count ?? 1;

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1 rounded-xl border bg-card p-5 shadow-xs">
                <h2 className="text-sm text-muted-foreground">
                    {t('print_report.total')}
                </h2>
                <span
                    className="text-[32px] leading-[1.1] font-bold tabular-nums"
                    data-test="report-total"
                >
                    {total}
                </span>
                <span className="text-xs text-muted-foreground">
                    {t('print_report.total_hint')}
                </span>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs md:col-span-2">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="font-semibold">{t('print_report.staff')}</h2>
                    <span className="text-xs text-muted-foreground">
                        {t('print_report.staff_hint')}
                    </span>
                </div>
                {staff.length > 0 ? (
                    <ul className="flex flex-col gap-3">
                        {staff.map(({ id, name, count }) => (
                            <li
                                key={id}
                                className="flex flex-col gap-1.5"
                                data-test="report-staff"
                            >
                                <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                                    <span className="min-w-0 wrap-anywhere">
                                        {name}
                                    </span>
                                    <span className="tabular-nums">
                                        {count}
                                    </span>
                                </div>
                                <div
                                    className="h-2 overflow-hidden rounded-full bg-muted"
                                    aria-hidden="true"
                                >
                                    <div
                                        className="h-full rounded-full bg-primary"
                                        style={{
                                            width: `${(count / highest) * 100}%`,
                                        }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p
                        className="text-sm text-muted-foreground"
                        data-test="report-staff-none"
                    >
                        {t('print_report.none')}
                    </p>
                )}
            </div>
        </div>
    );
}
