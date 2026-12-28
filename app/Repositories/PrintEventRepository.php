<?php

namespace App\Repositories;

use App\Contracts\Repositories\PrintEventRepositoryContract;
use App\Enums\PrintAction;
use App\Models\PrintEvent;

class PrintEventRepository implements PrintEventRepositoryContract
{
    public function createForPhotos(array $photoNumberIds, int $userId, PrintAction $action): void
    {
        foreach ($photoNumberIds as $photoNumberId) {
            PrintEvent::query()->create([
                'photo_number_id' => $photoNumberId,
                'user_id' => $userId,
                'action' => $action,
            ]);
        }
    }
}
