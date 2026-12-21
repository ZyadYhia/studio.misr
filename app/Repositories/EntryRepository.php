<?php

namespace App\Repositories;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Models\Entry;

class EntryRepository implements EntryRepositoryContract
{
    public function findWithPhotoNumbers(int $id): ?Entry
    {
        return Entry::query()->with('photoNumbers')->find($id);
    }
}
