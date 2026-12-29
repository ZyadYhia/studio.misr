<?php

namespace App\Repositories;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Enums\PrintStatus;
use App\Models\Entry;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class EntryRepository implements EntryRepositoryContract
{
    public function findWithPhotoNumbers(int $id): ?Entry
    {
        return Entry::query()->with('photoNumbers')->find($id);
    }

    public function getWithPhotoNumbers(int $id): Entry
    {
        return Entry::query()->with('photoNumbers')->findOrFail($id);
    }

    public function manyWithPhotoNumbers(array $ids): Collection
    {
        return Entry::query()->with('photoNumbers')->whereKey($ids)->get();
    }

    public function missingPhotoNumbers(?string $search, bool $newestFirst): Collection
    {
        $direction = $newestFirst ? 'desc' : 'asc';

        return $this->missing()
            ->with('photoNumbers')
            ->when($search !== null, function (Builder $query) use ($search): void {
                $like = '%'.addcslashes((string) $search, '%_\\').'%';

                $query->where(fn (Builder $either) => $either
                    ->whereRaw("name like ? escape '\\'", [$like])
                    ->orWhereRaw("mobile like ? escape '\\'", [$like]));
            })
            ->orderBy('created_at', $direction)
            ->orderBy('id', $direction)
            ->get();
    }

    public function countMissingPhotoNumbers(): int
    {
        return $this->missing()->count();
    }

    public function readyForPrinting(CarbonImmutable $from, CarbonImmutable $to, bool $newestFirst): Collection
    {
        $direction = $newestFirst ? 'desc' : 'asc';

        return Entry::query()
            ->with('photoNumbers')
            ->has('photoNumbers', '>=', DB::raw('entries.photos_expected'))
            ->whereHas('photoNumbers', fn (Builder $photos) => $photos->where('print_status', PrintStatus::NotPrinted))
            // The last number was added in the period: one was, and none after it.
            ->whereHas('photoNumbers', fn (Builder $photos) => $photos->where('created_at', '>=', $from->utc()))
            ->whereDoesntHave('photoNumbers', fn (Builder $photos) => $photos->where('created_at', '>=', $to->utc()))
            ->orderBy('created_at', $direction)
            ->orderBy('id', $direction)
            ->get();
    }

    public function create(
        string $name,
        ?string $mobile,
        ?string $extra1,
        ?string $extra2,
        int $photosExpected,
        int $createdBy,
    ): Entry {
        return Entry::query()->create([
            'name' => $name,
            'mobile' => $mobile,
            'extra_1' => $extra1,
            'extra_2' => $extra2,
            'photos_expected' => $photosExpected,
            'created_by' => $createdBy,
        ]);
    }

    public function increaseVersion(Entry $entry): void
    {
        $entry->increment('version');
    }

    /**
     * @return Builder<Entry>
     */
    private function missing(): Builder
    {
        return Entry::query()->has('photoNumbers', '<', DB::raw('entries.photos_expected'));
    }
}
