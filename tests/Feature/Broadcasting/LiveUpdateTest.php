<?php

use App\Enums\BroadcastChannel;
use App\Events\LiveUpdate;
use Illuminate\Broadcasting\Broadcasters\Broadcaster;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Support\Facades\Broadcast;

/*
 * The base live-update event (TDR-018, T-007): broadcast immediately on one
 * private data-area channel, named by the feature, with only record IDs as
 * its payload, never customer data.
 */

final class EntryNameChanged extends LiveUpdate
{
    /**
     * A public property holding customer data, to prove it is never sent.
     */
    public string $customerName = 'أحمد';

    public function __construct(int $entryId)
    {
        parent::__construct(BroadcastChannel::Entries, [$entryId]);
    }

    public function broadcastAs(): string
    {
        return 'entry.name-changed';
    }
}

final class CapturingBroadcaster extends Broadcaster
{
    /**
     * @var list<array{channels: list<string>, event: string, payload: array<mixed>}>
     */
    public array $sent = [];

    public function auth($request): mixed
    {
        return null;
    }

    public function validAuthenticationResponse($request, $result): mixed
    {
        return null;
    }

    /**
     * @param  array<mixed>  $channels
     * @param  string  $event
     * @param  array<mixed>  $payload
     */
    public function broadcast(array $channels, $event, array $payload = []): void
    {
        $names = [];

        foreach ($channels as $channel) {
            if ($channel instanceof Channel) {
                $names[] = $channel->name;
            } elseif (is_string($channel)) {
                $names[] = $channel;
            }
        }

        $this->sent[] = ['channels' => $names, 'event' => $event, 'payload' => $payload];
    }
}

it('is broadcast immediately, without a queue worker', function () {
    expect(new EntryNameChanged(7))->toBeInstanceOf(ShouldBroadcastNow::class);
});

it('sends only the record IDs on its private channel, under the feature\'s name', function () {
    $broadcaster = new CapturingBroadcaster;
    Broadcast::extend('capture', fn () => $broadcaster);
    config(['broadcasting.connections.capture' => ['driver' => 'capture']]);
    config(['broadcasting.default' => 'capture']);

    broadcast(new EntryNameChanged(7));

    expect($broadcaster->sent)->toHaveCount(1)
        ->and($broadcaster->sent[0]['channels'])->toBe(['private-entries'])
        ->and($broadcaster->sent[0]['event'])->toBe('entry.name-changed')
        ->and(array_diff_key($broadcaster->sent[0]['payload'], ['socket' => true]))->toBe(['ids' => [7]]);
});
