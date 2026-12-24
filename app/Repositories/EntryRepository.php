<?php

namespace App\Repositories;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Enums\PrintStatus;
use App\Models\Entry;

class EntryRepository implements EntryRepositoryContract
{
    public function findWithPhotoNumbers(int $id): ?Entry
    {
        return Entry::query()->with('photoNumbers')->find($id);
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
            'print_status' => PrintStatus::NotPrinted,
            'created_by' => $createdBy,
        ]);
    }
}
