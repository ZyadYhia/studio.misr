<?php

namespace App\Services;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Services\EntrySearchServiceContract;
use App\DataTransferObjects\Input\SearchFilterData;
use App\DataTransferObjects\Output\SearchResultData;
use App\DataTransferObjects\Output\SearchResultsData;
use App\Enums\SearchPeriod;
use App\Enums\SortOrder;
use App\Models\Entry;
use App\Services\Concerns\ChecksEditTime;
use App\Services\Concerns\ShowsPrintStatus;
use App\Services\Concerns\ShowsTimeEntered;
use Carbon\CarbonImmutable;

class EntrySearchService implements EntrySearchServiceContract
{
    use ChecksEditTime, ShowsPrintStatus, ShowsTimeEntered;

    /** How many results each «عرض المزيد» adds (PRD 02 D2-57 d). */
    private const int PER_PAGE = 50;

    public function __construct(
        private readonly EntryRepositoryContract $entries,
    ) {}

    public function search(SearchFilterData $filters): SearchResultsData
    {
        [$from, $until] = $this->range($filters);

        $found = $this->entries->search(
            photoNumber: $this->withoutFileExtension($filters->photoNumber),
            name: $filters->name,
            mobile: $filters->mobile,
            status: $filters->status,
            from: $from,
            until: $until,
            newestFirst: $filters->sort === SortOrder::NewestFirst,
            limit: $filters->page * self::PER_PAGE,
        );

        return new SearchResultsData(
            entries: array_values(array_map(
                fn (Entry $entry): SearchResultData => $this->result($entry, $filters),
                $found->items(),
            )),
            total: $found->total(),
        );
    }

    /**
     * The first moment searched and the first one after it, in Cairo time;
     * null is without a limit. A name or a mobile searches all days, and only
     * a chosen date narrows it (PRD 02 D2-21, D2-27, D2-46, D2-47, D2-57 g).
     *
     * @return array{CarbonImmutable|null, CarbonImmutable|null}
     */
    private function range(SearchFilterData $filters): array
    {
        $today = $filters->today;
        $tomorrow = $today->addDay();

        return match (true) {
            $filters->period === SearchPeriod::Today => [$today, $tomorrow],
            $filters->period === SearchPeriod::Yesterday => [$today->subDay(), $today],
            $filters->period === SearchPeriod::Last24Hours => [$today->subDay(), $tomorrow],
            $filters->period === SearchPeriod::Last7Days => [$today->subDays(7), $tomorrow],
            $filters->from !== null || $filters->to !== null => [$filters->from, ($filters->to ?? $today)->addDay()],
            $filters->older, $filters->name !== null, $filters->mobile !== null => [null, null],
            default => [$today, $tomorrow],
        };
    }

    /**
     * «IMG_0045.JPG», pasted from Photoshop, is looked for as «IMG_0045»
     * (PRD 02 D2-57 b). An extension has 3 or 4 characters with a letter in
     * them, and at most one digit at the end («.JPG», «.3FR», «.CR2»), so a
     * prefix with a dot keeps its number («A.0045», «A.B0045»).
     */
    private function withoutFileExtension(?string $photoNumber): ?string
    {
        return $photoNumber === null ? null : preg_replace('/(?<=.)\.(?=[0-9]*[a-z])(?![a-z0-9]*[0-9]{2}$)[a-z0-9]{3,4}$/i', '', $photoNumber);
    }

    private function result(Entry $entry, SearchFilterData $filters): SearchResultData
    {
        $entered = $this->timeEntered($entry, $filters->today);

        return new SearchResultData(
            id: $entry->id,
            name: $entry->name,
            extra1: $entry->extra_1,
            extra2: $entry->extra_2,
            mobile: $filters->withMobile ? $entry->mobile : null,
            date: $entered['date'],
            time: $entered['time'],
            isToday: $entered['isToday'],
            isYesterday: $entered['isYesterday'],
            isThisYear: $entered['isThisYear'],
            print: $this->printStatus($entry),
            edit: $this->editAccess($entry, $filters->viewer),
        );
    }
}
