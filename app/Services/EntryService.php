<?php

namespace App\Services;

use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Services\ActivityLogServiceContract;
use App\Contracts\Services\EntryServiceContract;
use App\DataTransferObjects\Input\ActivityData;
use App\DataTransferObjects\Input\CaptionData;
use App\DataTransferObjects\Input\CreateEntriesData;
use App\Enums\CaptionMode;
use App\Events\EntryCreated;
use App\Services\Concerns\RunsInTransactions;

class EntryService implements EntryServiceContract
{
    use RunsInTransactions;

    public function __construct(
        private readonly EntryRepositoryContract $entries,
        private readonly PhotoNumberRepositoryContract $photoNumbers,
        private readonly ActivityLogServiceContract $activities,
    ) {}

    public function create(CreateEntriesData $data): array
    {
        return $this->transaction(function () use ($data): array {
            $photosExpected = $data->mode === CaptionMode::Same ? $data->photos : 1;

            $ids = array_map(
                fn (CaptionData $caption): int => $this->createEntry($caption, $photosExpected, $data->createdBy),
                $data->captions,
            );

            $this->broadcastAfterCommit(new EntryCreated($ids));

            return $ids;
        });
    }

    private function createEntry(CaptionData $caption, int $photosExpected, int $createdBy): int
    {
        $entry = $this->entries->create(
            name: $caption->name,
            mobile: $caption->mobile,
            extra1: $caption->extra1,
            extra2: $caption->extra2,
            photosExpected: $photosExpected,
            createdBy: $createdBy,
        );

        $this->activities->record(new ActivityData(
            action: 'entry.created',
            subject: $entry,
            new: array_filter([
                'name' => $entry->name,
                'mobile' => $entry->mobile,
                'extra_1' => $entry->extra_1,
                'extra_2' => $entry->extra_2,
                'photos_expected' => $entry->photos_expected,
            ], fn (mixed $value): bool => $value !== null),
        ));

        foreach ($caption->photoNumbers as $typed) {
            $photoNumber = $this->photoNumbers->create($entry, $typed->prefix, $typed->number, $createdBy);

            $this->activities->record(new ActivityData(
                action: 'photo_number.added',
                subject: $entry,
                new: ['full_number' => $photoNumber->full_number],
            ));
        }

        return $entry->id;
    }
}
