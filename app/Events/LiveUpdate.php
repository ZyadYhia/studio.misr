<?php

namespace App\Events;

use App\Enums\BroadcastChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;

/**
 * The base of every live-update event (TDR-018, T-007).
 *
 * - Broadcast immediately during the request, no queue worker.
 * - On one private data-area channel, authorised by permission.
 * - Carries no customer data: the payload is only the IDs of the records
 *   changed. The kind of change is the event's name, which each feature task
 *   sets with `broadcastAs()` (e.g. `entry.created`). The page refetches its
 *   data with the `useLiveReload` hook (a partial reload), which goes through
 *   the normal login, session and permission checks.
 *
 * Send it from a service with `$this->broadcastAfterCommit(new ...)`
 * (RunsInTransactions), so it goes out only after the save commits and a
 * Reverb failure never fails the save.
 *
 * @example
 *     final class EntryCreated extends LiveUpdate
 *     {
 *         public function __construct(int $entryId)
 *         {
 *             parent::__construct(BroadcastChannel::Entries, [$entryId]);
 *         }
 *
 *         public function broadcastAs(): string
 *         {
 *             return 'entry.created';
 *         }
 *     }
 */
abstract class LiveUpdate implements ShouldBroadcastNow
{
    /**
     * @param  list<int>  $ids  The records changed.
     */
    public function __construct(
        public readonly BroadcastChannel $channel,
        public readonly array $ids,
    ) {}

    /**
     * The kind of change, as pages listen for it (with a leading dot).
     */
    abstract public function broadcastAs(): string;

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel($this->channel->value);
    }

    /**
     * @return array{ids: list<int>}
     */
    public function broadcastWith(): array
    {
        return ['ids' => $this->ids];
    }
}
