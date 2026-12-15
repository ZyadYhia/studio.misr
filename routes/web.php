<?php

use App\Http\Controllers\PreferenceController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    // The light/dark toggle and the language switch (design-system.md DS-21).
    Route::patch('preferences/theme', [PreferenceController::class, 'updateTheme'])
        ->name('preferences.theme.update');
    Route::patch('preferences/locale', [PreferenceController::class, 'updateLocale'])
        ->name('preferences.locale.update');
});

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';
