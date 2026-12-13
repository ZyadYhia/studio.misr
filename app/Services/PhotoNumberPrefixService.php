<?php

namespace App\Services;

use App\Contracts\Repositories\PhotoNumberPrefixRepositoryContract;
use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\DataTransferObjects\Output\PhotoNumberPrefixData;
use App\Models\PhotoNumberPrefix;

/**
 * Reference slice for the service layer (T-004), extended by the settings
 * feature (T-009).
 */
class PhotoNumberPrefixService implements PhotoNumberPrefixServiceContract
{
    public function __construct(
        private readonly PhotoNumberPrefixRepositoryContract $prefixes,
    ) {}

    public function list(): array
    {
        return array_values($this->prefixes->all()
            ->map(fn (PhotoNumberPrefix $prefix) => new PhotoNumberPrefixData(
                id: $prefix->id,
                value: $prefix->value,
                isDefault: $prefix->is_default,
            ))
            ->all());
    }
}
