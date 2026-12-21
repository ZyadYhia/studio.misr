<?php

namespace App\Http\Controllers;

use App\Contracts\Services\ActivityHistoryServiceContract;
use App\Http\Requests\ActivityLog\ListActivityRequest;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The activity history screen (PRD 03 D3-23, D3-24, D3-36, T-016). Read
 * only: there is no route that changes or removes a row (TDR-010).
 */
class ActivityController extends Controller
{
    public function __construct(
        private readonly ActivityHistoryServiceContract $history,
    ) {}

    public function index(ListActivityRequest $request): Response
    {
        $filters = $request->toData();

        return Inertia::render('activity/index', [
            'activities' => $this->history->page($filters),
            'filters' => $request->filters($filters),
            'users' => $this->history->users($request->withSuperAdmins()),
            'entry' => $filters->entryId === null ? null : $this->history->entry($filters->entryId),
        ]);
    }
}
