import { ArrowDownUp, X } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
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
import { ACTIVITY_GROUPS } from './labels';
import type {
    ActivityEntry,
    ActivityFilters,
    ActivityQuery,
    ActivityUser,
} from './types';

// shadcn/ui's Select can't hold an empty value, so "everyone" / "all
// actions" use this one.
const ALL = 'all';
const SYSTEM = 'system';

/**
 * The history's filters and sort dropdown (PRD 03 D3-36, D3-51, D3-52; PRD
 * 02 D2-45; design-system.md DS-24), as the Activity history design lays
 * them out. Every change reloads the rows from page 1.
 */
export function ActivityFiltersCard({
    filters,
    users,
    entry,
    onChange,
}: {
    filters: ActivityFilters;
    users: ActivityUser[];
    entry: ActivityEntry | null;
    onChange: (changes: Partial<ActivityQuery>) => void;
}) {
    const { t } = useTranslation();
    const onSearch = useCallback(
        (photoNumber: string | undefined) =>
            onChange({ photo_number: photoNumber }),
        [onChange],
    );
    const [photoNumber, setPhotoNumber] = useDelayedSearch(
        filters.photoNumber ?? '',
        onSearch,
    );

    return (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="activity-user">
                        {t('activity.filters.user')}
                    </Label>
                    <Select
                        value={filters.user ?? ALL}
                        onValueChange={(value) =>
                            onChange({
                                user: value === ALL ? undefined : value,
                            })
                        }
                    >
                        <SelectTrigger
                            id="activity-user"
                            className="w-full"
                            data-test="filter-user"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>
                                {t('activity.filters.everyone')}
                            </SelectItem>
                            {users.map((user) => (
                                <SelectItem
                                    key={user.id}
                                    value={String(user.id)}
                                >
                                    {user.name}
                                </SelectItem>
                            ))}
                            <SelectItem value={SYSTEM}>
                                {t('activity.filters.system')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="activity-group">
                        {t('activity.filters.group')}
                    </Label>
                    <Select
                        value={filters.group ?? ALL}
                        onValueChange={(value) =>
                            onChange({
                                group:
                                    value === ALL
                                        ? undefined
                                        : (value as App.Enums.ActivityGroup),
                            })
                        }
                    >
                        <SelectTrigger
                            id="activity-group"
                            className="w-full"
                            data-test="filter-group"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>
                                {t('activity.filters.any_group')}
                            </SelectItem>
                            {ACTIVITY_GROUPS.map((group) => (
                                <SelectItem key={group} value={group}>
                                    {t(`activity.groups.${group}`)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="activity-photo-number">
                        {t('activity.filters.photo_number')}
                    </Label>
                    <Input
                        id="activity-photo-number"
                        className="font-mono placeholder:font-sans"
                        dir="ltr"
                        placeholder={t('activity.filters.optional')}
                        value={photoNumber}
                        onChange={(event) => setPhotoNumber(event.target.value)}
                        data-test="filter-photo-number"
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="activity-sort">
                        {t('activity.filters.sort')}
                    </Label>
                    <Select
                        value={filters.sort}
                        onValueChange={(value) =>
                            onChange({ sort: value as App.Enums.SortOrder })
                        }
                    >
                        <SelectTrigger
                            id="activity-sort"
                            className="w-full"
                            data-test="filter-sort"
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
                                {t('activity.filters.newest')}
                            </SelectItem>
                            <SelectItem value="oldest">
                                {t('activity.filters.oldest')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="flex flex-wrap items-end gap-3">
                <div className="flex w-[200px] flex-col gap-2">
                    <Label htmlFor="activity-from">
                        {t('activity.filters.from')}
                    </Label>
                    <Input
                        id="activity-from"
                        type="date"
                        className="tabular-nums"
                        value={filters.from ?? ''}
                        max={filters.to ?? undefined}
                        onChange={(event) =>
                            onChange({ from: event.target.value || undefined })
                        }
                        data-test="filter-from"
                    />
                </div>
                <div className="flex w-[200px] flex-col gap-2">
                    <Label htmlFor="activity-to">
                        {t('activity.filters.to')}
                    </Label>
                    <Input
                        id="activity-to"
                        type="date"
                        className="tabular-nums"
                        value={filters.to ?? ''}
                        min={filters.from ?? undefined}
                        onChange={(event) =>
                            onChange({ to: event.target.value || undefined })
                        }
                        data-test="filter-to"
                    />
                </div>
                <span className="pb-2.5 text-xs text-muted-foreground">
                    {t('activity.filters.date_hint')}
                </span>
            </div>
            {/* What was left out of the search (PRD 03 D3-54): a backwards
                range under the dates, anything else under the filters. */}
            <InputError
                role="alert"
                message={
                    filters.error === null
                        ? undefined
                        : t(`activity.filters.errors.${filters.error}`)
                }
                data-test="filter-error"
            />
            {entry !== null && (
                <div
                    className="flex flex-wrap items-center gap-2"
                    data-test="entry-filter"
                >
                    <span className="text-sm text-muted-foreground">
                        {t('activity.filters.entry')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-brand-50 px-3 py-1 text-sm font-medium text-primary dark:bg-brand-950">
                        {entry.name}
                        {entry.photoNumbers.length > 0 && (
                            <>
                                {' · '}
                                <span className="font-mono" dir="ltr">
                                    {entry.photoNumbers.join(' · ')}
                                </span>
                            </>
                        )}
                        <button
                            type="button"
                            className="inline-flex size-5 items-center justify-center rounded-full hover:bg-primary/10"
                            onClick={() => onChange({ entry: undefined })}
                            aria-label={t('activity.filters.remove_entry')}
                            data-test="remove-entry-filter"
                        >
                            <X className="size-3" aria-hidden="true" />
                        </button>
                    </span>
                </div>
            )}
        </div>
    );
}
