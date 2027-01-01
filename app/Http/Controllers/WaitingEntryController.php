<?php

namespace App\Http\Controllers;

use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use App\DataTransferObjects\Output\WaitingFiltersData;
use App\Exceptions\TooManyPhotoNumbersException;
use App\Http\Requests\PhotoNumbers\AddPhotoNumbersRequest;
use App\Http\Requests\PhotoNumbers\ListWaitingEntriesRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The "waiting for photo number" list and adding photo numbers from it
 * (PRD 02 D2-1, D2-2, D2-12 – D2-16, D2-54, T-011).
 */
class WaitingEntryController extends Controller
{
    public function __construct(
        private readonly PhotoNumberServiceContract $photoNumbers,
        private readonly PhotoNumberPrefixServiceContract $prefixes,
    ) {}

    public function index(ListWaitingEntriesRequest $request): Response
    {
        $filters = $request->toData();

        // Closures: live updates reload each on its own (TDR-018).
        return Inertia::render('entries/waiting/index', [
            'entries' => fn () => $this->photoNumbers->waitingEntries($filters),
            'total' => fn () => $this->photoNumbers->waitingCount(),
            'filters' => new WaitingFiltersData($filters->search, $filters->sort),
            'canSeeMobile' => $filters->viewer->seesMobile,
            'prefixes' => fn () => $this->prefixes->list(),
            'photoNumbersToday' => fn () => $this->photoNumbers->usedToday(),
        ]);
    }

    public function store(AddPhotoNumbersRequest $request): RedirectResponse
    {
        $data = $request->toData();

        try {
            $missing = $this->photoNumbers->add($data);
        } catch (TooManyPhotoNumbersException) {
            // The dialog stays open with the entry's latest numbers, also
            // when it has just left the list (PRD 02 D2-54).
            Inertia::flash('waitingEntry', $this->photoNumbers->entry($data->entryId, $request->editor())->toArray());

            return back()->withErrors(['photo_numbers' => __('waiting.dialog.changed')]);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $missing === 0
                ? __('waiting.saved.complete')
                : __('waiting.saved.partial', ['number' => $missing]),
        ]);

        return back();
    }
}
