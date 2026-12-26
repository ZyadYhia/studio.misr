<?php

use App\Http\Middleware\ExpireIdleSessions;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\KeepTabletOnCustomerForm;
use App\Http\Middleware\LogOutDisabledAccounts;
use App\Http\Middleware\SetLocale;
use App\Http\Middleware\StartSession;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession as BaseStartSession;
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

        // A new PIN or password is saved exactly as typed, like the login
        // form's `password` is read (TDR-009).
        $middleware->trimStrings(except: ['secret', 'secret_confirmation']);

        // A live reload only reads the session (TDR-018).
        $middleware->web(replace: [BaseStartSession::class => StartSession::class]);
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

        // A refused PIN or password is never kept in the session (TDR-009).
        $exceptions->dontFlash(['secret', 'secret_confirmation']);

        // A live reload that arrives after logout goes to the login page
        // without becoming the page opened after login (TDR-018, PRD 03
        // D3-41).
        $exceptions->render(fn (AuthenticationException $exception, Request $request) => $request->hasHeader(ExpireIdleSessions::LIVE_UPDATE_HEADER)
            ? redirect()->route('login')
            : null);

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
