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

    public function find(int $id): PhotoNumberPrefix
    {
        return PhotoNumberPrefix::query()->findOrFail($id);
    }

    public function findDefault(): ?PhotoNumberPrefix
    {
        return PhotoNumberPrefix::query()->where('is_default', true)->first();
    }

    public function count(): int
    {
        return PhotoNumberPrefix::query()->count();
    }

    public function create(string $value, bool $isDefault = false): PhotoNumberPrefix
    {
        return PhotoNumberPrefix::query()->create([
            'value' => $value,
            'is_default' => $isDefault,
        ]);
    }

    public function updateValue(PhotoNumberPrefix $prefix, string $value): void
    {
        $prefix->update(['value' => $value]);
    }

    public function markDefault(PhotoNumberPrefix $prefix): void
    {
        $prefix->update(['is_default' => true]);
    }

    public function unmarkDefault(PhotoNumberPrefix $prefix): void
    {
        $prefix->update(['is_default' => false]);
    }

    public function delete(PhotoNumberPrefix $prefix): void
    {
        $prefix->delete();
    }
}
