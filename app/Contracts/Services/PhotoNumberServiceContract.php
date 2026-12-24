<?php

namespace App\Contracts\Services;

/**
 * Photo numbers (PRD 02).
 */
interface PhotoNumberServiceContract
{
    /**
     * The full photo numbers saved today, a Cairo day (architecture.md §5),
     * for the duplicate-today warning (PRD 02 D2-3, D2-50).
     *
     * @return list<string>
     */
    public function usedToday(): array;
}
