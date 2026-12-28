<?php

namespace App\Http\Controllers;

use App\Contracts\Services\PrintStatusServiceContract;
use App\Exceptions\EntryChangedException;
use App\Exceptions\MissingPhotoNumbersException;
use App\Exceptions\PhotoNumberOfAnotherEntryException;
use App\Http\Requests\PrintStatus\ChangePrintStatusesRequest;
use App\Http\Requests\PrintStatus\ChangePrintStatusRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Marking photos printed and setting them back (PRD 02 D2-9, D2-32, D2-51,
 * D2-53, D2-55, T-025). It has no screen of its own: the screens that show an
 * entry send the change here and are sent back with their latest data.
 */
class PrintStatusController extends Controller
{
    public function __construct(
        private readonly PrintStatusServiceContract $printStatus,
    ) {}

    public function update(ChangePrintStatusRequest $request): RedirectResponse
    {
        try {
            $status = $this->printStatus->change($request->toData());
        } catch (EntryChangedException) {
            Inertia::flash('toast', ['type' => 'warning', 'message' => __('print_status.changed')]);

            return back();
        } catch (MissingPhotoNumbersException) {
            return back()->withErrors(['print_status' => __('print_status.missing')]);
        } catch (PhotoNumberOfAnotherEntryException) {
            abort(Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // One photo needs no message: its badge says it (DS-39).
        if ($status->photosExpected > 1) {
            Inertia::flash('toast', [
                'type' => 'success',
                'message' => __('print_status.saved', ['printed' => $status->photosPrinted, 'total' => $status->photosExpected]),
            ]);
        }

        return back();
    }

    /**
     * The screen that asked shows the message, from what was changed and
     * skipped (PRD 02 D2-51, T-012).
     */
    public function updateMany(ChangePrintStatusesRequest $request): RedirectResponse
    {
        try {
            $result = $this->printStatus->changeMany($request->toData());
        } catch (PhotoNumberOfAnotherEntryException) {
            abort(Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        Inertia::flash('printStatuses', $result->toArray());

        return back();
    }
}
