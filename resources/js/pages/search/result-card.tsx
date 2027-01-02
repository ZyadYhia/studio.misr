import { Link } from '@inertiajs/react';
import { Calendar, Check, Copy, History } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EditEntryButton } from '@/components/entries/edit-entry-button';
import { PhotoNumberChip } from '@/components/entries/photo-number-chip';
import { PrintControl } from '@/components/entries/print-control';
import {
    PartlyPrinted,
    PrintStatusBadge,
} from '@/components/entries/print-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { dayText } from '@/lib/entry-day';
import { cn } from '@/lib/utils';
import { index as activity } from '@/routes/activity';
import type { SearchResult } from './types';

type Props = {
    result: SearchResult;
    canSeeMobile: boolean;
    canMarkPrinted: boolean;
    canViewHistory: boolean;
    /** How long ago the page got the results. */
    secondsSince: number;
    /** One change at a time: a second one would cancel the first's answer. */
    saving: boolean;
    /** The field copied last, on any result. */
    copied: string | null;
    onCopy: (key: string, label: string, text: string) => Promise<boolean>;
    onChoosePhotos: () => void;
    onSaving: (saving: boolean) => void;
};

/**
 * An entry found by the search: its photo numbers, day and print status, and
 * its texts, each with its own copy button, and «تعديل» (PRD 02 D2-6 – D2-8,
 * D2-42, D2-53, D2-57; PRD 03 D3-36; design-system.md DS-42).
 */
export function ResultCard({
    result,
    canSeeMobile,
    canMarkPrinted,
    canViewHistory,
    secondsSince,
    saving,
    copied,
    onCopy,
    onChoosePhotos,
    onSaving,
}: Props) {
    const { t } = useTranslation();
    const { language } = useLanguage();
    const { print } = result;
    const complete = print.photos.length >= print.photosExpected;

    const fields = [
        { key: 'name', text: result.name },
        { key: 'extra_1', text: result.extra1 },
        { key: 'extra_2', text: result.extra2 },
    ];

    return (
        <article
            className="rounded-xl border bg-card shadow-xs"
            aria-label={result.name}
            data-test="search-result"
        >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-b px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                    {print.photos.map((photo) => (
                        <PhotoNumberChip
                            key={photo.id}
                            number={photo.fullNumber}
                            className="h-[30px] text-[15px]"
                        />
                    ))}
                    {!complete && (
                        <Badge
                            className="bg-status-waiting-photo-number text-status-waiting-photo-number-foreground"
                            data-test="result-waiting"
                        >
                            <span
                                className="size-1.5 rounded-full bg-current"
                                aria-hidden="true"
                            />
                            {t('search.progress', {
                                added: print.photos.length,
                                expected: print.photosExpected,
                            })}
                        </Badge>
                    )}
                    <span
                        className="flex items-center gap-1 text-xs text-muted-foreground"
                        data-test="result-entered"
                    >
                        <Calendar className="size-4" aria-hidden="true" />
                        {dayText(t, language, result)}{' '}
                        <span className="tabular-nums" dir="ltr">
                            {result.time}
                        </span>
                    </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
                    {complete && <PrintStatusBadge status={print.status} />}
                    <PartlyPrinted entry={print} />
                    {canMarkPrinted && (
                        <PrintControl
                            entry={print}
                            disabled={saving}
                            onChoosePhotos={onChoosePhotos}
                            onSaving={onSaving}
                        />
                    )}
                    <EditEntryButton
                        entryId={result.id}
                        edit={result.edit}
                        secondsSince={secondsSince}
                        sayLocked
                    />
                    {canViewHistory && (
                        <Button asChild variant="ghost" size="sm">
                            <Link
                                href={activity.url({
                                    query: { entry: result.id },
                                })}
                                data-test="result-history"
                            >
                                <History aria-hidden="true" />
                                {t('search.history')}
                            </Link>
                        </Button>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2 px-4 py-3">
                {fields.map(({ key, text }) => (
                    <CopyField
                        key={key}
                        label={t(`entries.fields.${key}`)}
                        text={text}
                        copied={copied === `${result.id}-${key}`}
                        onCopy={(label, value) =>
                            onCopy(`${result.id}-${key}`, label, value)
                        }
                        data-test={`field-${key}`}
                    />
                ))}
                {canSeeMobile && (
                    <div
                        className="flex flex-col justify-center rounded-lg border border-transparent bg-muted px-3 py-2"
                        data-test="result-mobile"
                    >
                        <span className="text-xs text-muted-foreground">
                            {t('search.mobile')}
                        </span>
                        <span className="font-semibold tabular-nums" dir="ltr">
                            {result.mobile ?? '—'}
                        </span>
                    </div>
                )}
            </div>
        </article>
    );
}

function CopyField({
    label,
    text,
    copied,
    onCopy,
    'data-test': dataTest,
}: {
    label: string;
    text: string | null;
    copied: boolean;
    onCopy: (label: string, text: string) => Promise<boolean>;
    'data-test': string;
}) {
    const { t } = useTranslation();
    const value = useRef<HTMLSpanElement>(null);

    async function copy(shown: string): Promise<void> {
        // Not copied: selected, to be copied with the keyboard (D2-57 k).
        if (!(await onCopy(label, shown)) && value.current !== null) {
            window.getSelection()?.selectAllChildren(value.current);
        }
    }

    return (
        <div
            className="flex min-w-0 items-center gap-2 rounded-lg border bg-background py-2 ps-3 pe-2"
            data-test={dataTest}
        >
            <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span ref={value} className="font-semibold wrap-anywhere">
                    {text ?? '—'}
                </span>
            </div>
            {text !== null && (
                <Button
                    type="button"
                    size="sm"
                    variant={copied ? 'ghost' : 'outline'}
                    className={cn(
                        copied &&
                            'text-success-foreground hover:text-success-foreground',
                    )}
                    onClick={() => void copy(text)}
                    aria-label={t('search.copy_field', { field: label })}
                    data-test="copy"
                >
                    {copied ? (
                        <Check aria-hidden="true" />
                    ) : (
                        <Copy aria-hidden="true" />
                    )}
                    {t(copied ? 'search.copied' : 'search.copy')}
                </Button>
            )}
        </div>
    );
}
