<?php

namespace App\Repositories;

use App\Contracts\Repositories\PhotoNumberPrefixRepositoryContract;
use App\Models\PhotoNumberPrefix;
use Illuminate\Support\Collection;

class PhotoNumberPrefixRepository implements PhotoNumberPrefixRepositoryContract
{
    public function all(): Collection
    {
        return PhotoNumberPrefix::query()
            ->orderByDesc('is_default')
            ->orderBy('value')
            ->get()
            ->toBase();
    }
}
