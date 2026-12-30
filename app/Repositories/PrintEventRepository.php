<?php

namespace App\Repositories;

use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Enums\PrintAction;
use App\Models\PrintEvent;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class PrintEventRepository implements PrintEventRepositoryContract
{
    public function createForPhotos(array $photoNumberIds, int $userId, PrintAction $action): void
    {
        foreach ($photoNumberIds as $photoNumberId) {
            PrintEvent::query()->create([
                'photo_number_id' => $photoNumberId,
                'user_id' => $userId,
                'action' => $action,
            ]);
        }
    }

    public function countPrintedByUser(?CarbonImmutable $from, CarbonImmutable $until): array
    {
        return array_values(User::query()
            ->whereHas('printEvents', fn (Builder $events) => $this->inPeriod($events, $from, $until))
            ->withCount(['printEvents as printed_count' => fn (Builder $events) => $this->inPeriod($events, $from, $until)])
            ->orderByDesc('printed_count')
            ->orderBy('name')
            ->orderBy('id')
            ->get()
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'count' => (int) $user->printed_count,
            ])
            ->all());
    }

    public function printed(?CarbonImmutable $from, CarbonImmutable $until, bool $newestFirst, int $limit): Collection
    {
        $direction = $newestFirst ? 'desc' : 'asc';

        return $this->inPeriod(PrintEvent::query(), $from, $until)
            ->select('print_events.*')
            ->join('photo_numbers', 'photo_numbers.id', '=', 'print_events.photo_number_id')
            ->join('entries', 'entries.id', '=', 'photo_numbers.entry_id')
            ->with(['photoNumber.entry', 'user'])
            ->orderBy('entries.created_at', $direction)
            ->orderBy('print_events.id', $direction)
            ->limit($limit)
            ->get();
    }

    /**
     * @param  Builder<PrintEvent>  $events
     * @return Builder<PrintEvent>
     */
    private function inPeriod(Builder $events, ?CarbonImmutable $from, CarbonImmutable $until): Builder
    {
        return $events
            ->where('print_events.action', PrintAction::Printed)
            ->when($from !== null, fn (Builder $query) => $query->where('print_events.created_at', '>=', $from?->utc()))
            ->where('print_events.created_at', '<', $until->utc());
    }
}
