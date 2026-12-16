<?php

namespace App\Repositories;

use App\Contracts\Repositories\DatabaseSnapshotRepositoryContract;
use Illuminate\Database\ConnectionInterface;

class DatabaseSnapshotRepository implements DatabaseSnapshotRepositoryContract
{
    public function __construct(
        private readonly ConnectionInterface $connection,
    ) {}

    public function snapshotTo(string $path): void
    {
        $this->connection->statement('VACUUM INTO ?', [$path]);
    }
}
