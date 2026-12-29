<?php

namespace App\Http\Controllers;

use App\Contracts\Services\EntrySearchServiceContract;
use App\Http\Requests\Entries\SearchEntriesRequest;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Search and copy (PRD 02 D2-5 – D2-8, D2-57, T-013). Read only: copying
 * changes nothing (D2-31), and marking a result printed goes to
 * PrintStatusController.
 */
class SearchController extends Controller
{
    public function __construct(
        private readonly EntrySearchServiceContract $search,
    ) {}

    public function index(SearchEntriesRequest $request): Response
    {
        $filters = $request->toData();

        return Inertia::render('search/index', [
            // A closure: live updates reload it on its own (TDR-018).
            'results' => fn () => $this->search->search($filters),
            'filters' => $request->filters($filters),
            'canSeeMobile' => $filters->withMobile,
            'canMarkPrinted' => $request->canMarkPrinted(),
            'canViewHistory' => $request->canViewHistory(),
        ]);
    }
}
