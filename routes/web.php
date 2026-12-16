<?php

use App\Enums\Screen;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PreferenceController;
use Illuminate\Support\Facades\Route;

// "/" sends each user to their landing page (PRD 03 D3-41).
Route::get('/', HomeController::class)->name('home');

Route::middleware(['auth'])->group(function () {
    // The light/dark toggle and the language switch (design-system.md DS-21).
    Route::patch('preferences/theme', [PreferenceController::class, 'updateTheme'])
        ->name('preferences.theme.update');
    Route::patch('preferences/locale', [PreferenceController::class, 'updateLocale'])
        ->name('preferences.locale.update');

    // Screens not built yet: their URL, name and permission are fixed here
    // with a placeholder page; each feature task replaces the placeholder
    // and keeps the URL and name (architecture.md §4 "Screen URLs", T-021).
    $placeholder = function (string $uri, Screen $screen): void {
        Route::inertia($uri, 'placeholder', ['screen' => $screen->value])
            ->middleware('can:'.$screen->permission()->value)
            ->name($screen->value);
    };

    $placeholder('entries/create', Screen::CustomerEntry);
    $placeholder('entries/waiting', Screen::WaitingForPhotoNumber);
    $placeholder('entries/ready', Screen::ReadyForPrinting);
    $placeholder('search', Screen::Search);
    $placeholder('reports/printing', Screen::PrintingReport);
    $placeholder('activity', Screen::ActivityHistory);
    $placeholder('accounts', Screen::Accounts);
    $placeholder('roles', Screen::RolesAndPermissions);
});

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';

// A URL that matches no page: "عميل" is sent back to the customer form by
// KeepTabletOnCustomerForm (PRD 01 D1-23); everyone else gets a 404 (T-021).
Route::fallback(fn () => abort(404));
