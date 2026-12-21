<?php

namespace App\Contracts\Repositories;

use App\Models\PhotoNumberPrefix;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;

interface PhotoNumberPrefixRepositoryContract
{
    /**
     * Every prefix, the default first, then alphabetically.
     *
     * @return Collection<int, PhotoNumberPrefix>
     */
    public function all(): Collection;

    /**
     * @throws ModelNotFoundException<PhotoNumberPrefix>
     */
    public function find(int $id): PhotoNumberPrefix;

    /**
     * The default prefix, if one is marked (PRD 02 D2-26, D2-39).
     */
    public function findDefault(): ?PhotoNumberPrefix;

    public function count(): int;

    public function create(string $value, bool $isDefault = false): PhotoNumberPrefix;

    public function updateValue(PhotoNumberPrefix $prefix, string $value): void;

    public function markDefault(PhotoNumberPrefix $prefix): void;

    public function unmarkDefault(PhotoNumberPrefix $prefix): void;

    public function delete(PhotoNumberPrefix $prefix): void;
}
