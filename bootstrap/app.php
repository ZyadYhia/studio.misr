<?php

use App\Http\Middleware\ExpireIdleSessions;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\KeepTabletOnCustomerForm;
use App\Http\Middleware\LogOutDisabledAccounts;
use App\Http\Middleware\SetLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['sidebar_state']);

        $middleware->web(append: [
            LogOutDisabledAccounts::class,
            ExpireIdleSessions::class,
            SetLocale::class,
            KeepTabletOnCustomerForm::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // A logged-in user who opens a page they may not use gets the 403
        // page inside the app shell, in their language, with a way back to
        // their landing page (PRD 03 D3-41, design-system.md DS-25, TDR-013).
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request): Response {
            if ($response->getStatusCode() !== 403 || $request->user() === null || $request->expectsJson()) {
                return $response;
            }

            return Inertia::render('errors/forbidden')
                ->toResponse($request)
                ->setStatusCode(403);
        });
    })->create();
