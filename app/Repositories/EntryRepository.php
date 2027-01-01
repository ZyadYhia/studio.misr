<?php

namespace App\Repositories;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Enums\PrintStatus;
use App\Enums\SearchStatus;
use App\Models\Entry;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class EntryRepository implements EntryRepositoryContract
{
    /** Letters written in more than one way, and the vowel marks (PRD 02 D2-57 c). */
    private const array SAME_IN_NAMES = [
        'أ' => 'ا',
        'إ' => 'ا',
        'آ' => 'ا',
        'ة' => 'ه',
        'ى' => 'ي',
        "\u{064B}" => '',
        "\u{064C}" => '',
        "\u{064D}" => '',
        "\u{064E}" => '',
        "\u{064F}" => '',
        "\u{0650}" => '',
        "\u{0651}" => '',
        "\u{0652}" => '',
        "\u{0670}" => '',
    ];

    public function findWithPhotoNumbers(int $id): ?Entry
    {
        return Entry::query()->with('photoNumbers')->find($id);
    }

    public function getWithPhotoNumbers(int $id): Entry
    {
        return Entry::query()->with('photoNumbers')->findOrFail($id);
    }

    public function getForEditing(int $id): Entry
    {
        return Entry::query()->with(['photoNumbers', 'creator.roles'])->findOrFail($id);
    }

    public function manyWithPhotoNumbers(array $ids): Collection
    {
        return Entry::query()->with('photoNumbers')->whereKey($ids)->get();
    }

    public function missingPhotoNumbers(?string $search, bool $withMobile, bool $newestFirst): Collection
    {
        $direction = $newestFirst ? 'desc' : 'asc';

        return $this->missing()
            ->with('photoNumbers')
            ->when($search !== null, fn (Builder $query) => $query->where(fn (Builder $either) => $either
                ->where(fn (Builder $entry) => $this->nameContains($entry, (string) $search))
                ->when($withMobile, fn (Builder $either) => $either
                    ->orWhere(fn (Builder $entry) => $this->contains($entry, 'mobile', (string) $search)))))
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

    public function search(
        ?string $photoNumber,
        ?string $name,
        ?string $mobile,
        ?SearchStatus $status,
        ?CarbonImmutable $from,
        ?CarbonImmutable $until,
        bool $newestFirst,
        int $limit,
    ): LengthAwarePaginator {
        $direction = $newestFirst ? 'desc' : 'asc';

        return Entry::query()
            ->with('photoNumbers')
            ->when($photoNumber !== null, fn (Builder $query) => $query->whereHas(
                'photoNumbers',
                fn (Builder $photos) => $this->contains(
                    $photos,
                    ctype_digit((string) $photoNumber) ? 'number' : 'full_number',
                    (string) $photoNumber,
                ),
            ))
            ->when($name !== null, fn (Builder $query) => $this->nameContains($query, (string) $name))
            ->when($mobile !== null, fn (Builder $query) => $this->contains($query, 'mobile', (string) $mobile))
            ->when($status !== null, fn (Builder $query) => match ($status) {
                SearchStatus::Waiting => $query->has('photoNumbers', '<', DB::raw('entries.photos_expected')),
                SearchStatus::Printed => $query->printed(),
                default => $query
                    ->has('photoNumbers', '>=', DB::raw('entries.photos_expected'))
                    ->whereHas('photoNumbers', fn (Builder $photos) => $photos->where('print_status', PrintStatus::NotPrinted)),
            })
            ->when($from !== null, fn (Builder $query) => $query->where('created_at', '>=', $from?->utc()))
            ->when($until !== null, fn (Builder $query) => $query->where('created_at', '<', $until?->utc()))
            ->orderBy('created_at', $direction)
            ->orderBy('id', $direction)
            ->paginate(perPage: $limit, page: 1);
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

    public function update(
        Entry $entry,
        string $name,
        ?string $mobile,
        ?string $extra1,
        ?string $extra2,
        int $photosExpected,
    ): void {
        $entry->update([
            'name' => $name,
            'mobile' => $mobile,
            'extra_1' => $extra1,
            'extra_2' => $extra2,
            'photos_expected' => $photosExpected,
        ]);
    }

    public function increaseVersion(Entry $entry): void
    {
        $entry->increment('version');
    }

    /**
     * The column holds this text, with nothing typed taken as a wildcard.
     *
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     * @param  literal-string  $column  A column, or SQL that gives a text.
     * @return Builder<TModel>
     */
    private function contains(Builder $query, string $column, string $text): Builder
    {
        return $query->whereRaw($column." like ? escape '\\'", ['%'.addcslashes($text, '%_\\').'%']);
    }

    /**
     * The name holds this text when أ إ آ ا, ة ه and ى ي are the same letter
     * and vowel marks are left out, on both sides (PRD 02 D2-57 c, TDR-006).
     *
     * @param  Builder<Entry>  $query
     * @return Builder<Entry>
     */
    private function nameContains(Builder $query, string $text): Builder
    {
        $column = 'name';

        foreach (self::SAME_IN_NAMES as $letter => $same) {
            $column = "replace({$column}, '{$letter}', '{$same}')";
        }

        return $this->contains($query, $column, strtr($text, self::SAME_IN_NAMES));
    }

    /**
     * @return Builder<Entry>
     */
    private function missing(): Builder
    {
        return Entry::query()->has('photoNumbers', '<', DB::raw('entries.photos_expected'));
    }
}
