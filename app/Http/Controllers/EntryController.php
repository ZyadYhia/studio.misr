<?php

namespace App\Http\Controllers;

use App\Contracts\Services\EntryServiceContract;
use App\Contracts\Services\PhotoNumberPrefixServiceContract;
use App\Contracts\Services\PhotoNumberServiceContract;
use App\Exceptions\EditTimeOverException;
use App\Exceptions\EntryChangedException;
use App\Exceptions\MissingPhotoNumbersException;
use App\Exceptions\PhotoNumberOfAnotherEntryException;
use App\Exceptions\TooManyPhotoNumbersException;
use App\Http\Requests\Entries\EditEntryRequest;
use App\Http\Requests\Entries\ShowEntryFormRequest;
use App\Http\Requests\Entries\StoreEntryRequest;
use App\Http\Requests\Entries\UpdateEntryRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

/**
 * The customer form on the tablet ("عميل") and the staff PC (PRD 01, T-010):
 * one URL; the layout follows the user (architecture.md §4 "Screen URLs").
 * And editing a saved entry (PRD 02 D2-59, T-014).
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

    /**
     * The edit screen (PRD 02 D2-59, T-014).
     */
    public function edit(EditEntryRequest $request): Response
    {
        $editor = $request->editor();
        $correctsNumbers = $editor->correctsOwnRecent || $editor->correctsAny;

        // Closures: live updates reload each on its own (TDR-018).
        return Inertia::render('entries/edit/index', [
            'entry' => fn () => $this->entries->forEditing($request->entryId(), $editor),
            'prefixes' => fn () => $editor->addsNumbers || $correctsNumbers ? $this->prefixes->list() : [],
            // Only for "Add photo number" (PRD 02 D2-50).
            'photoNumbersToday' => fn () => $editor->addsNumbers ? $this->photoNumbers->usedToday() : [],
            'canSeeMobile' => $editor->seesMobile,
            'canCorrectNumbers' => $correctsNumbers,
            'canCorrectAnyNumber' => $editor->correctsAny,
            'mayAddNumbers' => $editor->addsNumbers,
            'canChangePrintStatus' => $editor->changesPrintStatus,
            'canViewHistory' => $request->canViewHistory(),
            'backUrl' => $request->backUrl(),
        ]);
    }

    /**
     * Saves the edit screen, which stays open with the entry as it is now,
     * also when the save is refused (PRD 02 D2-59 c – e).
     */
    public function update(UpdateEntryRequest $request): RedirectResponse
    {
        try {
            $this->entries->update($request->toData());
        } catch (EntryChangedException) {
            return back()->withErrors(['changed' => __('edit_entry.changed.title')]);
        } catch (EditTimeOverException) {
            return back()->withErrors(['time_over' => __('edit_entry.window.closed')]);
        } catch (TooManyPhotoNumbersException $exception) {
            return back()->withErrors(['fields.photos_expected' => __('edit_entry.count.too_low', ['number' => $exception->alreadyAdded])]);
        } catch (MissingPhotoNumbersException) {
            return back()->withErrors(['printed' => __('print_status.missing')]);
        } catch (PhotoNumberOfAnotherEntryException) {
            abort(HttpResponse::HTTP_UNPROCESSABLE_ENTITY);
        }

        return back();
    }
}
