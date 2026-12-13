<?php

use App\Http\Controllers\Settings\PhotoNumberPrefixController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', '/settings/appearance');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');

    Route::get('settings/photo-number-prefixes', [PhotoNumberPrefixController::class, 'index'])
        ->name('photo-number-prefixes.index');
});
