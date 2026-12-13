<?php

namespace App\Http\Controllers\Settings;

use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ListPhotoNumberPrefixesRequest;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Thin controller: the Form Request has already validated and authorized
 * the request; the service does the work (architecture.md §6).
 */
class PhotoNumberPrefixController extends Controller
{
    public function __construct(
        private readonly PhotoNumberPrefixServiceContract $prefixes,
    ) {}

    public function index(ListPhotoNumberPrefixesRequest $request): Response
    {
        return Inertia::render('settings/photo-number-prefixes', [
            'prefixes' => $this->prefixes->list(),
        ]);
    }
}
