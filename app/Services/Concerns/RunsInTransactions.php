<?php

namespace App\Services\Concerns;

use Closure;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * The transaction and broadcasting pattern every service follows
 * (architecture.md §6, TDR-018):
 *
 * 1. A service method that changes more than one record wraps its work in
 *    `$this->transaction(...)`, so it all saves or all rolls back.
 * 2. Its activity history row is written inside that same transaction, through
 *    ActivityLogServiceContract, so the change and its log row go together.
 * 3. Live-update events are sent with `$this->broadcastAfterCommit(...)`: only
 *    once the transaction has committed, and a broadcasting failure is reported
 *    but never undoes or fails the saved change.
 */
trait RunsInTransactions
{
    /**
     * @template TResult
     *
     * @param  Closure(): TResult  $work
     * @return TResult
     */
    protected function transaction(Closure $work): mixed
    {
        return DB::transaction($work);
    }

    protected function broadcastAfterCommit(object $event): void
    {
        DB::afterCommit(function () use ($event): void {
            try {
                broadcast($event);
            } catch (Throwable $exception) {
                report($exception);
            }
        });
    }
}
