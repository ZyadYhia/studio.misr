<?php

namespace App\Http\Controllers;

use App\Contracts\Services\PrintReportServiceContract;
use App\Http\Requests\Reports\ShowPrintReportRequest;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The owner's printing report (PRD 00 D16, PRD 02 D2-58, T-015). Read only.
 */
class PrintReportController extends Controller
{
    public function __construct(
        private readonly PrintReportServiceContract $reports,
    ) {}

    public function index(ShowPrintReportRequest $request): Response
    {
        $filters = $request->toData();

        return Inertia::render('reports/printing/index', [
            // A closure: live updates reload it on its own (TDR-018).
            'report' => fn () => $this->reports->report($filters),
            'filters' => $request->filters($filters),
        ]);
    }
}
