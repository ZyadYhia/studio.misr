<?php

namespace App\Http\Controllers;

use App\Contracts\Services\UserPreferenceServiceContract;
use App\DataTransferObjects\Input\UpdateLocaleData;
use App\DataTransferObjects\Input\UpdateThemeData;
use App\Http\Requests\Preferences\UpdateLocaleRequest;
use App\Http\Requests\Preferences\UpdateThemeRequest;
use Illuminate\Http\RedirectResponse;

/**
 * Thin controller for the light/dark toggle and the language switch
 * (architecture.md §6, design-system.md DS-21).
 */
class PreferenceController extends Controller
{
    public function __construct(
        private readonly UserPreferenceServiceContract $preferences,
    ) {}

    public function updateTheme(UpdateThemeRequest $request): RedirectResponse
    {
        $this->preferences->updateTheme(new UpdateThemeData($request->theme()));

        return back();
    }

    public function updateLocale(UpdateLocaleRequest $request): RedirectResponse
    {
        $this->preferences->updateLocale(new UpdateLocaleData($request->locale()));

        return back();
    }
}
