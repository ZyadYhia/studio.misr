import { ArrowDownUp, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useDelayedSearch } from '@/hooks/use-delayed-search';
import { cn } from '@/lib/utils';
import { DateFilter } from './date-filter';
import type { Filters, SearchQuery } from './types';

// shadcn/ui's Select can't hold an empty value, so "all" uses this one.
const ALL = 'all';

/**
 * What is searched for, and the sort dropdown (PRD 02 D2-5, D2-11, D2-45,
 * D2-57; design-system.md DS-24, DS-42). Each keeps the others' choices.
 */
export function SearchFilters({
    filters,
    canSeeMobile,
    disabled,
    onChange,
}: {
    filters: Filters;
    canSeeMobile: boolean;
    /** While a print status is saved: another page would cancel its answer. */
    disabled: boolean;
    onChange: (changes: Partial<SearchQuery>) => void;
}) {
    const { t } = useTranslation();
    const [photoNumber, setPhotoNumber] = useDelayedSearch(
        filters.photoNumber ?? '',
        useCallback(
            (text: string | undefined) => onChange({ photo_number: text }),
            [onChange],
        ),
    );
    const [name, setName] = useDelayedSearch(
        filters.name ?? '',
        useCallback(
            (text: string | undefined) => onChange({ name: text }),
            [onChange],
        ),
    );
    const [mobile, setMobile] = useDelayedSearch(
        filters.mobile ?? '',
        useCallback(
            (text: string | undefined) => onChange({ mobile: text }),
            [onChange],
        ),
    );

    return (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
            <Field id="search-photo-number" label={t('search.photo_number')}>
                <div className="relative">
                    <Search
                        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    {/* The box around the text is left to right; the icon
                        stays at the page's start. */}
                    <Input
                        id="search-photo-number"
                        className="h-12 px-9 font-mono text-lg font-semibold placeholder:font-sans"
                        dir="ltr"
                        autoComplete="off"
                        aria-describedby="search-photo-number-hint"
                        placeholder={t('search.photo_number_placeholder')}
                        disabled={disabled}
                        value={photoNumber}
                        onChange={(event) => setPhotoNumber(event.target.value)}
                        data-test="search-photo-number"
                    />
                </div>
                <span
                    id="search-photo-number-hint"
                    className="text-[13px] text-muted-foreground"
                >
                    {t('search.photo_number_hint')}
                </span>
            </Field>
            <div
                className={cn(
                    'grid grid-cols-2 gap-4',
                    canSeeMobile ? 'md:grid-cols-4' : 'md:grid-cols-3',
                )}
            >
                <Field id="search-name" label={t('search.name')}>
                    <Input
                        id="search-name"
                        autoComplete="off"
                        placeholder={t('search.optional')}
                        disabled={disabled}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        data-test="search-name"
                    />
                </Field>
                {canSeeMobile && (
                    <Field id="search-mobile" label={t('search.mobile')}>
                        <Input
                            id="search-mobile"
                            className="tabular-nums"
                            dir="ltr"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder={t('search.optional')}
                            disabled={disabled}
                            value={mobile}
                            onChange={(event) => setMobile(event.target.value)}
                            data-test="search-mobile"
                        />
                    </Field>
                )}
                <Field id="search-status" label={t('search.status')}>
                    <Select
                        value={filters.status ?? ALL}
                        disabled={disabled}
                        onValueChange={(value) =>
                            onChange({
                                status:
                                    value === ALL
                                        ? undefined
                                        : (value as App.Enums.SearchStatus),
                            })
                        }
                    >
                        <SelectTrigger
                            id="search-status"
                            className="w-full min-w-0"
                            data-test="search-status"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>
                                {t('search.all')}
                            </SelectItem>
                            <SelectItem value="not_printed">
                                {t('print_status.not_printed')}
                            </SelectItem>
                            <SelectItem value="printed">
                                {t('print_status.printed')}
                            </SelectItem>
                            <SelectItem value="waiting">
                                {t('search.waiting')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </Field>
                <Field id="search-sort" label={t('search.sort')}>
                    <Select
                        value={filters.sort}
                        disabled={disabled}
                        onValueChange={(value) =>
                            onChange({ sort: value as App.Enums.SortOrder })
                        }
                    >
                        <SelectTrigger
                            id="search-sort"
                            className="w-full min-w-0"
                            data-test="search-sort"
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
                                {t('search.newest')}
                            </SelectItem>
                            <SelectItem value="oldest">
                                {t('search.oldest')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </Field>
            </div>
            <Separator />
            <DateFilter
                filters={filters}
                disabled={disabled}
                onChange={onChange}
            />
        </div>
    );
}

function Field({
    id,
    label,
    children,
}: {
    id: string;
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
        </div>
    );
}
