<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Daily backup at 14:00 Cairo time with catch-up and hourly retries; the
// command decides whether a backup is due (TDR-016, architecture.md §7).
Schedule::command('backup:database --scheduled')
    ->everyMinute()
    ->withoutOverlapping();
