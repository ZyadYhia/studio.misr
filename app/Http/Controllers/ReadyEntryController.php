<?php

namespace App\Http\Controllers;

use App\Contracts\Services\PrintStatusServiceContract;
use App\Http\Requests\PrintStatus\ListReadyEntriesRequest;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The "ready for printing" list, day by day (PRD 02 D2-15, D2-18, D2-41,
 * D2-56, T-012). Its changes go to PrintStatusController.
 */
class ReadyEntryController extends Controller
{
    public function __construct(
        private readonly PrintStatusServiceContract $printStatus,
    ) {}

    public function index(ListReadyEntriesRequest $request): Response
    {
        $filters = $request->toData();

        return Inertia::render('entries/ready/index', [
            'entries' => fn () => $this->printStatus->readyEntries($filters),
            'filters' => $request->filters($filters),
        ]);
    }
}
