<?php

use App\Http\Controllers\Settings\PhotoNumberPrefixController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::get('settings/photo-number-prefixes', [PhotoNumberPrefixController::class, 'index'])
        ->name('photo-number-prefixes.index');
});
