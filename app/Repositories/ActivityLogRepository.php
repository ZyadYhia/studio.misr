<?php

namespace App\Repositories;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Models\Entry;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use RuntimeException;
use Spatie\Activitylog\Models\Activity;

class ActivityLogRepository implements ActivityLogRepositoryContract
{
    public function create(
        string $action,
        ?User $causer,
        ?Model $subject,
        array $properties,
        array $old,
        array $new,
    ): Activity {
        $logger = activity()
            ->event($action)
            ->causedBy($causer)
            ->withProperties($properties);

        if ($subject !== null) {
            $logger->performedOn($subject);
        }

        if ($old !== [] || $new !== []) {
            $logger->withChanges(['old' => $old, 'attributes' => $new]);
        }

        $activity = $logger->log($action);

        if (! $activity instanceof Activity) {
            throw new RuntimeException("The activity [{$action}] was not recorded: activity logging is turned off.");
        }

        return $activity;
    }

    public function page(
        ?int $causerId,
        bool $withoutCauser,
        ?array $actions,
        ?CarbonImmutable $fromUtc,
        ?CarbonImmutable $toUtc,
        ?string $photoNumber,
        ?int $entryId,
        bool $newestFirst,
        int $perPage,
        int $page,
    ): LengthAwarePaginator {
        $direction = $newestFirst ? 'desc' : 'asc';

        return Activity::query()
            ->with([
                'causer',
                'subject' => fn (MorphTo $subject) => $subject->morphWith([Entry::class => ['photoNumbers']]),
            ])
            ->when($causerId !== null, fn (Builder $query) => $query
                ->where('causer_type', (new User)->getMorphClass())
                ->where('causer_id', $causerId))
            ->when($withoutCauser, fn (Builder $query) => $query->whereNull('causer_id'))
            ->when($actions !== null, fn (Builder $query) => $query->whereIn('event', $actions ?? []))
            ->when($fromUtc !== null, fn (Builder $query) => $query->where('created_at', '>=', $fromUtc))
            ->when($toUtc !== null, fn (Builder $query) => $query->where('created_at', '<=', $toUtc))
            ->when($entryId !== null, fn (Builder $query) => $query
                ->where('subject_type', (new Entry)->getMorphClass())
                ->where('subject_id', $entryId))
            ->when($photoNumber !== null, fn (Builder $query) => $query->whereHasMorph(
                'subject',
                [Entry::class],
                fn (Builder $entry) => $entry->whereHas(
                    'photoNumbers',
                    fn (Builder $number) => $number->whereRaw(
                        "full_number like ? escape '\\'",
                        ['%'.addcslashes((string) $photoNumber, '%_\\').'%'],
                    ),
                ),
            ))
            ->orderBy('created_at', $direction)
            ->orderBy('id', $direction)
            ->paginate(perPage: $perPage, page: $page);
    }
}
