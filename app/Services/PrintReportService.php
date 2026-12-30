<?php

namespace App\Services;

use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Contracts\Services\PrintReportServiceContract;
use App\DataTransferObjects\Input\PrintReportFilterData;
use App\DataTransferObjects\Output\PrintReportData;
use App\DataTransferObjects\Output\PrintReportNameData;
use App\DataTransferObjects\Output\PrintReportStaffData;
use App\Enums\PrintReportPeriod;
use App\Enums\SortOrder;
use App\Models\PrintEvent;
use App\Services\Concerns\ShowsTimeEntered;
use Carbon\CarbonImmutable;
use LogicException;

class PrintReportService implements PrintReportServiceContract
{
    use ShowsTimeEntered;

    /** How many names each «عرض المزيد» adds (PRD 02 D2-58 c). */
    private const int PER_PAGE = 50;

    public function __construct(
        private readonly PrintEventRepositoryContract $printEvents,
    ) {}

    public function report(PrintReportFilterData $filters): PrintReportData
    {
        [$from, $to] = $this->days($filters);
        $until = $this->moveDays($to ?? $filters->today, 1);

        $staff = $this->printEvents->countPrintedByUser($from, $until);
        $names = $this->printEvents->printed(
            from: $from,
            until: $until,
            newestFirst: $filters->sort === SortOrder::NewestFirst,
            limit: $filters->page * self::PER_PAGE,
        );

        return new PrintReportData(
            from: $from?->toDateString(),
            to: $to?->toDateString(),
            total: array_sum(array_column($staff, 'count')),
            staff: array_map(
                fn (array $account): PrintReportStaffData => new PrintReportStaffData(...$account),
                $staff,
            ),
            names: array_values($names
                ->map(fn (PrintEvent $event): PrintReportNameData => $this->name($event, $filters->today))
                ->all()),
        );
    }

    /**
     * The first and the last Cairo day counted. Without a first one it counts
     * from the start, without a last one until today (PRD 02 D2-46, D2-58 e).
     *
     * @return array{CarbonImmutable|null, CarbonImmutable|null}
     */
    private function days(PrintReportFilterData $filters): array
    {
        $today = $filters->today;
        $yesterday = $this->moveDays($today, -1);

        return match ($filters->period) {
            PrintReportPeriod::Today => [$today, $today],
            PrintReportPeriod::Yesterday => [$yesterday, $yesterday],
            PrintReportPeriod::Last7Days => [$this->moveDays($today, -7), $today],
            PrintReportPeriod::Day => [$filters->day, $filters->day],
            PrintReportPeriod::Range => [$filters->from, $filters->to],
        };
    }

    /**
     * The start of the Cairo day this many days away. The day summer time
     * starts has no midnight: it starts at 01:00, and moving that time alone
     * would start the other day an hour late.
     */
    private function moveDays(CarbonImmutable $day, int $days): CarbonImmutable
    {
        return $day->addDays($days)->startOfDay();
    }

    private function name(PrintEvent $event, CarbonImmutable $today): PrintReportNameData
    {
        // Entries, photo numbers and accounts are never deleted (PRD 00 D12,
        // PRD 02 D2-43, PRD 03 D3-11).
        $photo = $event->photoNumber ?? throw new LogicException('A print event without its photo.');
        $entry = $photo->entry ?? throw new LogicException('A photo number without its entry.');
        $user = $event->user ?? throw new LogicException('A print event without its account.');
        $entered = $this->timeEntered($entry, $today);

        return new PrintReportNameData(
            id: $event->id,
            name: $entry->name,
            photoNumber: $photo->full_number,
            date: $entered['date'],
            time: $entered['time'],
            isToday: $entered['isToday'],
            isYesterday: $entered['isYesterday'],
            isThisYear: $entered['isThisYear'],
            printedBy: $user->name,
        );
    }
}
