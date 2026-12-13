<?php

namespace App\Contracts\Repositories;

use App\Models\PhotoNumberPrefix;
use Illuminate\Support\Collection;

interface PhotoNumberPrefixRepositoryContract
{
    /**
     * Every prefix, the default first, then alphabetically.
     *
     * @return Collection<int, PhotoNumberPrefix>
     */
    public function all(): Collection;
}
