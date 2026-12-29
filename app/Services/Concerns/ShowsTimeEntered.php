<?php

namespace App\Services\Concerns;

use App\Models\Entry;
use Carbon\CarbonImmutable;

/**
 * When an entry was entered, in Cairo time, as the lists show it (PRD 02
 * D2-54 b, D2-56 b).
 */
trait ShowsTimeEntered
{
    /**
     * @param  CarbonImmutable  $today  Any moment of today, in Cairo.
     * @return array{at: int, date: string, time: string, isToday: bool, isYesterday: bool, isThisYear: bool}
     */
    private function timeEntered(Entry $entry, CarbonImmutable $today): array
    {
        $at = CarbonImmutable::instance($entry->created_at ?? CarbonImmutable::now())->setTimezone($today->getTimezone());

        return [
            'at' => $at->getTimestamp(),
            'date' => $at->toDateString(),
            'time' => $at->format('H:i'),
            'isToday' => $at->isSameDay($today),
            'isYesterday' => $at->isSameDay($today->subDay()),
            'isThisYear' => $at->year === $today->year,
        ];
    }
}
