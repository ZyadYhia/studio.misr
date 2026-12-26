<?php

namespace App\Http\Controllers;

use App\Contracts\Services\EntryServiceContract;
use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use App\Http\Requests\Entries\ShowEntryFormRequest;
use App\Http\Requests\Entries\StoreEntryRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The customer form on the tablet ("عميل") and the staff PC (PRD 01, T-010).
 * One URL; the layout follows the user (architecture.md §4 "Screen URLs").
 */
class EntryController extends Controller
{
    public function __construct(
        private readonly EntryServiceContract $entries,
        private readonly PhotoNumberPrefixServiceContract $prefixes,
        private readonly PhotoNumberServiceContract $photoNumbers,
    ) {}

    public function create(ShowEntryFormRequest $request): Response
    {
        $canAddPhotoNumbers = $request->canAddPhotoNumbers();

        return Inertia::render('entries/create', [
            'canAddPhotoNumbers' => $canAddPhotoNumbers,
            // Reloaded on their own by live updates (TDR-018): the prefixes
            // on `.prefixes.changed`, today's numbers on `.entry.created`
            // and `.photo_number.added`.
            'prefixes' => fn () => $canAddPhotoNumbers ? $this->prefixes->list() : [],
            'photoNumbersToday' => fn () => $canAddPhotoNumbers ? $this->photoNumbers->usedToday() : [],
        ]);
    }

    public function store(StoreEntryRequest $request): RedirectResponse
    {
        $this->entries->create($request->toData());

        return back();
    }
}
