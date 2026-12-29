<?php

namespace App\Repositories;

use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Enums\PrintStatus;
use App\Models\Entry;
use App\Models\PhotoNumber;
use Carbon\CarbonImmutable;

class PhotoNumberRepository implements PhotoNumberRepositoryContract
{
    public function create(Entry $entry, string $prefix, string $number, int $assignedBy): PhotoNumber
    {
        return PhotoNumber::query()->create([
            'entry_id' => $entry->id,
            'prefix' => $prefix,
            'number' => $number,
            'full_number' => $prefix.$number,
            'assigned_by' => $assignedBy,
        ]);
    }

    public function correct(PhotoNumber $photoNumber, string $prefix, string $number): void
    {
        $photoNumber->update([
            'prefix' => $prefix,
            'number' => $number,
            'full_number' => $prefix.$number,
        ]);
    }

    public function setPrintStatus(array $ids, PrintStatus $status): void
    {
        PhotoNumber::query()->whereKey($ids)->update(['print_status' => $status]);
    }

    public function fullNumbersSavedBetween(CarbonImmutable $from, CarbonImmutable $to): array
    {
        /** @var list<string> */
        return PhotoNumber::query()
            ->where('created_at', '>=', $from->utc())
            ->where('created_at', '<', $to->utc())
            ->distinct()
            ->orderBy('full_number')
            ->pluck('full_number')
            ->all();
    }
}
