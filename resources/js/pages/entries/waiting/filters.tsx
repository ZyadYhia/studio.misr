import { ArrowDownUp, Search } from 'lucide-react';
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
import { useDelayedSearch } from '@/hooks/use-delayed-search';
import type { Filters, WaitingQuery } from './types';

/**
 * The search by name or mobile, or by name only without "See customer mobile"
 * (D2-54 g), and the sort dropdown (PRD 02 D2-2, D2-45; design-system.md
 * DS-24). Each keeps the other's choice.
 */
export function WaitingFilters({
    filters,
    canSeeMobile,
    onChange,
}: {
    filters: Filters;
    canSeeMobile: boolean;
    onChange: (changes: Partial<WaitingQuery>) => void;
}) {
    const { t } = useTranslation();
    const onSearch = useCallback(
        (search: string | undefined) => onChange({ search }),
        [onChange],
    );
    const [search, setSearch] = useDelayedSearch(
        filters.search ?? '',
        onSearch,
    );

    return (
        <div className="flex flex-wrap items-end gap-3">
            <div className="flex min-w-60 flex-[1_1_100%] flex-col gap-2 md:max-w-[420px] md:flex-auto">
                <Label htmlFor="waiting-search">
                    {t(canSeeMobile ? 'waiting.search' : 'waiting.search_name')}
                </Label>
                <div className="relative">
                    <Search
                        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        id="waiting-search"
                        type="search"
                        className="ps-9"
                        autoComplete="off"
                        placeholder={t(
                            canSeeMobile
                                ? 'waiting.search_placeholder'
                                : 'waiting.search_name_placeholder',
                        )}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        data-test="waiting-search"
                    />
                </div>
            </div>
            <div className="flex w-[190px] flex-col gap-2">
                <Label htmlFor="waiting-sort">{t('waiting.sort')}</Label>
                <Select
                    value={filters.sort}
                    onValueChange={(value) =>
                        onChange({
                            // Typed but not searched yet: kept too.
                            search: search.trim() || undefined,
                            sort: value as App.Enums.SortOrder,
                        })
                    }
                >
                    <SelectTrigger
                        id="waiting-sort"
                        className="w-full"
                        data-test="waiting-sort"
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
                            {t('waiting.newest')}
                        </SelectItem>
                        <SelectItem value="oldest">
                            {t('waiting.oldest')}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
