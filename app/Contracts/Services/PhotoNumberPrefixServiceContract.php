<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\CreatePhotoNumberPrefixData;
use App\DataTransferObjects\Input\UpdatePhotoNumberPrefixData;
use App\DataTransferObjects\Output\PhotoNumberPrefixData;
use App\Exceptions\LastPhotoNumberPrefixException;
use App\Models\PhotoNumberPrefix;
use Illuminate\Database\Eloquent\ModelNotFoundException;

/**
 * The photo number prefixes in settings (PRD 02 D2-19, D2-22 – D2-26,
 * D2-38 – D2-40). Every change is logged and broadcast on the settings
 * channel; photo numbers already saved are never touched (TDR-006).
 */
interface PhotoNumberPrefixServiceContract
{
    /**
     * Every prefix, the default first.
     *
     * @return list<PhotoNumberPrefixData>
     */
    public function list(): array;

    public function create(CreatePhotoNumberPrefixData $data): void;

    /**
     * @throws ModelNotFoundException<PhotoNumberPrefix>
     */
    public function update(UpdatePhotoNumberPrefixData $data): void;

    /**
     * Removes a prefix. The default may be removed while others exist; then
     * there is no default until a new one is marked (D2-39).
     *
     * @throws LastPhotoNumberPrefixException when it is the last prefix (D2-39).
     * @throws ModelNotFoundException<PhotoNumberPrefix>
     */
    public function delete(int $id): void;

    /**
     * Marks a prefix as the default and unmarks the previous one (D2-26).
     *
     * @throws ModelNotFoundException<PhotoNumberPrefix>
     */
    public function makeDefault(int $id): void;
}
