<?php

namespace App\Services;

use App\Contracts\Repositories\PhotoNumberRepositoryContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Config\Repository as Config;

class PhotoNumberService implements PhotoNumberServiceContract
{
    public function __construct(
        private readonly PhotoNumberRepositoryContract $photoNumbers,
        private readonly Config $config,
    ) {}

    public function usedToday(): array
    {
        // The day starts and ends in Cairo time; the query runs on UTC.
        $start = CarbonImmutable::now($this->config->string('app.display_timezone'))->startOfDay();

        return $this->photoNumbers->fullNumbersSavedBetween($start, $start->addDay());
    }
}
