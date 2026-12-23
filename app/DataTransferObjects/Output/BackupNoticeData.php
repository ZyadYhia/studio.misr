<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * The failed-backup banner at the top of every page (PRD 03 D3-42,
 * design-system.md DS-36, T-026). Times are already in Cairo time
 * (architecture.md §5).
 */
#[TypeScript]
class BackupNoticeData extends Data
{
    /**
     * @param  bool  $uploadWaiting  The copy was made and only its upload to Google Drive waits; false when the copy itself failed.
     * @param  string  $date  Cairo day of the last run, YYYY-MM-DD.
     * @param  string  $time  Cairo time of the last run on a 12-hour clock, e.g. 3:00.
     * @param  bool  $isPm  Whether that time is after noon (م / PM).
     * @param  bool  $isToday  Whether the Cairo day is today.
     */
    public function __construct(
        public bool $uploadWaiting,
        public string $date,
        public string $time,
        public bool $isPm,
        public bool $isToday,
    ) {}
}
