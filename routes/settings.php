<?php

use App\Http\Controllers\Settings\PhotoNumberPrefixController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::get('settings/photo-number-prefixes', [PhotoNumberPrefixController::class, 'index'])
        ->name('photo-number-prefixes.index');
    Route::post('settings/photo-number-prefixes', [PhotoNumberPrefixController::class, 'store'])
        ->name('photo-number-prefixes.store');
    Route::patch('settings/photo-number-prefixes/{prefix}', [PhotoNumberPrefixController::class, 'update'])
        ->whereNumber('prefix')
        ->name('photo-number-prefixes.update');
    Route::delete('settings/photo-number-prefixes/{prefix}', [PhotoNumberPrefixController::class, 'destroy'])
        ->whereNumber('prefix')
        ->name('photo-number-prefixes.destroy');
    Route::put('settings/photo-number-prefixes/{prefix}/default', [PhotoNumberPrefixController::class, 'makeDefault'])
        ->whereNumber('prefix')
        ->name('photo-number-prefixes.default');
});
