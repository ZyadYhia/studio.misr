<?php

namespace App\Services;

use App\Contracts\Repositories\PhotoNumberPrefixRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\CreatePhotoNumberPrefixData;
use App\DataTransferObjects\Input\UpdatePhotoNumberPrefixData;
use App\DataTransferObjects\Output\PhotoNumberPrefixData;
use App\Events\PhotoNumberPrefixesChanged;
use App\Exceptions\LastPhotoNumberPrefixException;
use App\Models\PhotoNumberPrefix;
use App\Services\Concerns\RunsInTransactions;

/**
 * The photo number prefixes in settings (T-004 reference slice, T-009).
 * Photo numbers store their own copy of the prefix text, so nothing here
 * touches `photo_numbers` (PRD 02 D2-24, TDR-006).
 */
class PhotoNumberPrefixService implements PhotoNumberPrefixServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly PhotoNumberPrefixRepositoryContract $prefixes,
        private readonly ActivityLogServiceContract $activities,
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

    public function create(CreatePhotoNumberPrefixData $data): void
    {
        $this->transaction(function () use ($data): void {
            $prefix = $this->prefixes->create($data->value);

            $this->activities->record(new ActivityData(
                action: 'photo_number_prefix.created',
                subject: $prefix,
                new: ['value' => $prefix->value],
            ));

            $this->broadcastAfterCommit(new PhotoNumberPrefixesChanged([$prefix->id]));
        });
    }

    public function update(UpdatePhotoNumberPrefixData $data): void
    {
        $this->transaction(function () use ($data): void {
            $prefix = $this->prefixes->find($data->id);
            $old = $prefix->value;

            if ($old === $data->value) {
                return;
            }

            $this->prefixes->updateValue($prefix, $data->value);

            $this->activities->record(new ActivityData(
                action: 'photo_number_prefix.updated',
                subject: $prefix,
                old: ['value' => $old],
                new: ['value' => $data->value],
            ));

            $this->broadcastAfterCommit(new PhotoNumberPrefixesChanged([$prefix->id]));
        });
    }

    public function delete(int $id): void
    {
        $this->transaction(function () use ($id): void {
            $prefix = $this->prefixes->find($id);

            if ($this->prefixes->count() <= 1) {
                throw new LastPhotoNumberPrefixException;
            }

            $this->prefixes->delete($prefix);

            $this->activities->record(new ActivityData(
                action: 'photo_number_prefix.deleted',
                subject: $prefix,
                old: ['value' => $prefix->value, 'is_default' => $prefix->is_default],
            ));

            $this->broadcastAfterCommit(new PhotoNumberPrefixesChanged([$prefix->id]));
        });
    }

    public function makeDefault(int $id): void
    {
        $this->transaction(function () use ($id): void {
            $prefix = $this->prefixes->find($id);

            if ($prefix->is_default) {
                return;
            }

            $previous = $this->prefixes->findDefault();

            if ($previous !== null) {
                $this->prefixes->unmarkDefault($previous);
            }

            $this->prefixes->markDefault($prefix);

            $this->activities->record(new ActivityData(
                action: 'photo_number_prefix.default_set',
                subject: $prefix,
                old: ['default' => $previous?->value],
                new: ['default' => $prefix->value],
            ));

            $this->broadcastAfterCommit(new PhotoNumberPrefixesChanged(
                $previous === null ? [$prefix->id] : [$previous->id, $prefix->id],
            ));
        });
    }
}
