<?php

namespace App\Contracts\Repositories;

/**
 * Copies the whole database safely while the app runs (TDR-016, TDR-006).
 */
interface DatabaseSnapshotRepositoryContract
{
    /**
     * Writes a consistent copy of the database to the given file with SQLite's
     * `VACUUM INTO`, never a raw file copy (WAL mode). The file must not exist.
     */
    public function snapshotTo(string $path): void;
}
