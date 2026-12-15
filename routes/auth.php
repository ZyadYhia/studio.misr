<?php

use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

/*
 * Only login and logout from Fortify (TDR-009). Fortify's own route file is
 * turned off (FortifyServiceProvider), so its other routes, such as password
 * confirmation, don't exist. Same names, controller and middleware as Fortify's.
 */

Route::middleware('guest:'.Config::string('fortify.guard'))->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth:'.Config::string('fortify.guard'))
    ->name('logout');
