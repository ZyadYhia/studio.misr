import { ArrowDownUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PhotoNumberChip } from '@/components/entries/photo-number-chip';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/hooks/use-language';
import { dayText } from '@/lib/entry-day';
import type { Report } from './types';

/**
 * The customers printed in the period, one row per printing (PRD 02 D2-45,
 * D2-58 a – c, h; design-system.md DS-24, DS-43). They show when the report
 * opens; the tick hides them on this screen only.
 */
export function NamesCard({
    names,
    total,
    sort,
    onSort,
    onMore,
}: Pick<Report, 'names' | 'total'> & {
    sort: App.Enums.SortOrder;
    onSort: (sort: App.Enums.SortOrder) => void;
    onMore: () => void;
}) {
    const { t } = useTranslation();
    const [isShown, setIsShown] = useState(true);

    return (
        <div className="rounded-xl border bg-card shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                <Label className="flex items-center gap-2.5 text-base leading-normal font-semibold">
                    <Checkbox
                        checked={isShown}
                        onCheckedChange={(checked) =>
                            setIsShown(checked === true)
                        }
                        data-test="show-names"
                    />
                    {t('print_report.names.show')}
                </Label>
                {isShown && (
                    <Select
                        value={sort}
                        onValueChange={(value) =>
                            onSort(value as App.Enums.SortOrder)
                        }
                    >
                        <SelectTrigger
                            className="w-[190px]"
                            aria-label={t('print_report.names.sort')}
                            data-test="names-sort"
                        >
                            <span className="flex items-center gap-2">
                                <ArrowDownUp
                                    className="size-4 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <SelectValue />
                            </span>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">
                                {t('print_report.names.newest')}
                            </SelectItem>
                            <SelectItem value="oldest">
                                {t('print_report.names.oldest')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                )}
            </div>
            {!isShown && (
                <Line test="names-hidden">
                    {t('print_report.names.hidden')}
                </Line>
            )}
            {isShown && names.length === 0 && (
                <Line test="names-none">{t('print_report.none')}</Line>
            )}
            {isShown && names.length > 0 && <NamesTable names={names} />}
            {isShown && names.length < total && (
                <div className="flex justify-center p-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onMore}
                        data-test="show-more"
                    >
                        {t('print_report.names.more')}
                    </Button>
                </div>
            )}
        </div>
    );
}

function Line({ test, children }: { test: string; children: ReactNode }) {
    return (
        <p className="px-5 py-4 text-sm text-muted-foreground" data-test={test}>
            {children}
        </p>
    );
}

/** At phone width each row stacks, as the design shows. */
function NamesTable({ names }: Pick<Report, 'names'>) {
    const { t } = useTranslation();
    const { language } = useLanguage();

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm max-md:block">
                <thead className="text-[13px] text-muted-foreground max-md:hidden">
                    <tr>
                        <Th>{t('print_report.names.name')}</Th>
                        <Th>{t('print_report.names.photo_number')}</Th>
                        <Th>{t('print_report.names.entered')}</Th>
                        <Th>{t('print_report.names.printed_by')}</Th>
                    </tr>
                </thead>
                <tbody className="max-md:block">
                    {names.map((each) => (
                        <tr
                            key={each.id}
                            className="border-t align-middle max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3.5 max-md:gap-y-1.5 max-md:px-3.5 max-md:py-3 max-md:first:border-t-0 md:hover:bg-muted"
                            data-test="report-name"
                        >
                            <td className="px-4 py-3 font-semibold wrap-anywhere max-md:block max-md:flex-[1_1_100%] max-md:p-0">
                                {each.name}
                            </td>
                            <td className="px-4 py-3 max-md:block max-md:p-0">
                                <PhotoNumberChip number={each.photoNumber} />
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums max-md:block max-md:p-0">
                                {dayText(t, language, each)}{' '}
                                <span dir="ltr">{each.time}</span>
                            </td>
                            <td className="px-4 py-3 wrap-anywhere max-md:block max-md:p-0">
                                {each.printedBy}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Th({ children }: { children: ReactNode }) {
    return (
        <th className="px-4 py-2.5 text-start font-medium whitespace-nowrap">
            {children}
        </th>
    );
}
