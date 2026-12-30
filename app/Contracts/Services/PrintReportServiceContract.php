<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\PrintReportFilterData;
use App\DataTransferObjects\Output\PrintReportData;

/**
 * The owner's printing report (PRD 00 D16, PRD 02 D2-33, D2-34, D2-58).
 */
interface PrintReportServiceContract
{
    /**
     * The photos printed in the period: in total, per account, and the
     * customer names up to the page asked for.
     */
    public function report(PrintReportFilterData $filters): PrintReportData;
}
