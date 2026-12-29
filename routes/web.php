<?php

use App\Enums\Screen;
use App\Http\Controllers\AccountController;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\EntryController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\OwnAccountController;
use App\Http\Controllers\PreferenceController;
use App\Http\Controllers\PrintStatusController;
use App\Http\Controllers\ReadyEntryController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\WaitingEntryController;
use App\Models\Entry;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Models\Role;

// "/" sends each user to their landing page (PRD 03 D3-41).
Route::get('/', HomeController::class)->name('home');

Route::model('account', User::class);
Route::model('entry', Entry::class);
Route::model('role', Role::class);

Route::middleware(['auth'])->group(function () {
    // The light/dark toggle and the language switch (design-system.md DS-21).
    Route::patch('preferences/theme', [PreferenceController::class, 'updateTheme'])
        ->name('preferences.theme.update');
    Route::patch('preferences/locale', [PreferenceController::class, 'updateLocale'])
        ->name('preferences.locale.update');

    // "My account settings": the logged-in user's own name, username and
    // login (PRD 03 D3-30, D3-33, D3-60, T-024). Opened from the user menu.
    Route::get('account', [OwnAccountController::class, 'edit'])->name('account.edit');
    Route::patch('account/profile', [OwnAccountController::class, 'updateProfile'])
        ->name('account.profile.update');
    Route::put('account/login', [OwnAccountController::class, 'changeLogin'])
        ->name('account.login.update');

    // The accounts screen (PRD 03, T-008, T-017). `{account}` is bound here, since
    // controllers never receive models (architecture.md §6). Accounts are never deleted, so
    // there is no delete route (D3-11).
    Route::get('accounts', [AccountController::class, 'index'])->name('accounts.index');
    Route::post('accounts', [AccountController::class, 'store'])->name('accounts.store');
    Route::patch('accounts/{account}/disable', [AccountController::class, 'disable'])
        ->whereNumber('account')
        ->name('accounts.disable');
    Route::patch('accounts/{account}/enable', [AccountController::class, 'enable'])
        ->whereNumber('account')
        ->name('accounts.enable');
    Route::put('accounts/{account}/login', [AccountController::class, 'resetLogin'])
        ->whereNumber('account')
        ->name('accounts.login.reset');
    Route::put('accounts/{account}/role', [AccountController::class, 'changeRole'])
        ->whereNumber('account')
        ->name('accounts.role.update');

    // The roles & permissions screen (PRD 03 D3-9, D3-37 – D3-40, T-017).
    // `{role}` is bound here, like `{account}`.
    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
    Route::post('roles', [RoleController::class, 'store'])->name('roles.store');
    Route::patch('roles/{role}', [RoleController::class, 'rename'])
        ->whereNumber('role')
        ->name('roles.update');
    Route::put('roles/{role}/permissions', [RoleController::class, 'updatePermissions'])
        ->whereNumber('role')
        ->name('roles.permissions.update');
    Route::delete('roles/{role}', [RoleController::class, 'destroy'])
        ->whereNumber('role')
        ->name('roles.destroy');

    // The activity history (PRD 03 D3-23, D3-36, T-016). Read only: rows are
    // never changed or removed, so this is its only route (TDR-010).
    Route::get('activity', [ActivityController::class, 'index'])->name('activity.index');

    // The customer form, on the tablet ("عميل") and the staff PC (PRD 01,
    // T-010). The URL and name come from T-021 (architecture.md §4).
    Route::get('entries/create', [EntryController::class, 'create'])->name('entries.create');
    Route::post('entries', [EntryController::class, 'store'])->name('entries.store');

    // Editing an entry and correcting its photo numbers (PRD 02 D2-59,
    // T-014). No route deletes an entry or removes a photo number: neither is
    // ever done (PRD 00 D12, PRD 02 D2-43).
    Route::get('entries/{entry}/edit', [EntryController::class, 'edit'])
        ->whereNumber('entry')
        ->name('entries.edit');
    Route::put('entries/{entry}', [EntryController::class, 'update'])
        ->whereNumber('entry')
        ->name('entries.update');

    // The "waiting for photo number" list and adding numbers from it (PRD 02,
    // T-011). A number is only added here; correcting one is on the
    // edit screen.
    Route::get('entries/waiting', [WaitingEntryController::class, 'index'])->name('entries.waiting');
    Route::post('entries/{entry}/photo-numbers', [WaitingEntryController::class, 'store'])
        ->whereNumber('entry')
        ->name('entries.photo-numbers.store');

    // The "ready for printing" list, day by day (PRD 02 D2-18, T-012). Its
    // changes use the two routes below.
    Route::get('entries/ready', [ReadyEntryController::class, 'index'])->name('entries.ready');

    // Marking photos printed and setting them back, for one entry or for
    // several at once (PRD 02 D2-51, D2-53, T-025).
    Route::put('entries/print-status', [PrintStatusController::class, 'updateMany'])
        ->name('entries.print-status.update-many');
    Route::put('entries/{entry}/print-status', [PrintStatusController::class, 'update'])
        ->whereNumber('entry')
        ->name('entries.print-status.update');

    // Search and copy (PRD 02 D2-5 – D2-8, D2-57, T-013). Read only.
    Route::get('search', [SearchController::class, 'index'])->name('search.index');

    // Screens not built yet: their URL, name and permission are fixed here
    // with a placeholder page; each feature task replaces the placeholder
    // and keeps the URL and name (architecture.md §4 "Screen URLs", T-021).
    $placeholder = function (string $uri, Screen $screen): void {
        Route::inertia($uri, 'placeholder', ['screen' => $screen->value])
            ->middleware('can:'.$screen->permission()->value)
            ->name($screen->value);
    };

    $placeholder('reports/printing', Screen::PrintingReport);
});

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';

// A URL that matches no page: "عميل" is sent back to the customer form by
// KeepTabletOnCustomerForm (PRD 01 D1-23); everyone else gets a 404 (T-021).
Route::fallback(fn () => abort(404));
