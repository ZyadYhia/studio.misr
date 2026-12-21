<?php

namespace App\Http\Controllers\Settings;

use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Exceptions\LastPhotoNumberPrefixException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\DeletePhotoNumberPrefixRequest;
use App\Http\Requests\Settings\ListPhotoNumberPrefixesRequest;
use App\Http\Requests\Settings\MakeDefaultPhotoNumberPrefixRequest;
use App\Http\Requests\Settings\StorePhotoNumberPrefixRequest;
use App\Http\Requests\Settings\UpdatePhotoNumberPrefixRequest;
use Illuminate\Http\RedirectResponse;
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
        return Inertia::render('settings/photo-number-prefixes/index', [
            'prefixes' => $this->prefixes->list(),
        ]);
    }

    public function store(StorePhotoNumberPrefixRequest $request): RedirectResponse
    {
        $this->prefixes->create($request->prefixData());

        return back();
    }

    public function update(UpdatePhotoNumberPrefixRequest $request): RedirectResponse
    {
        $this->prefixes->update($request->prefixData());

        return back();
    }

    public function destroy(DeletePhotoNumberPrefixRequest $request): RedirectResponse
    {
        try {
            $this->prefixes->delete($request->prefixId());
        } catch (LastPhotoNumberPrefixException) {
            // Shown as an Alert above the list (PRD 02 D2-39, Settings design).
            return back()->withErrors(['last' => __('settings.prefixes.last')]);
        }

        return back();
    }

    public function makeDefault(MakeDefaultPhotoNumberPrefixRequest $request): RedirectResponse
    {
        $this->prefixes->makeDefault($request->prefixId());

        return back();
    }
}
