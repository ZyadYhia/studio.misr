<?php

use App\Enums\BroadcastChannel;
use App\Models\PhotoNumberPrefix;
use App\Services\Concerns\RunsInTransactions;
use Illuminate\Broadcasting\BroadcastException;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Queue;

/*
 * The shared broadcast mechanism (TDR-018, T-007): events go out immediately,
 * without a queue worker, only after the transaction commits, and a Reverb
 * failure is logged without failing the save. Uses a real Reverb broadcaster
 * pointed at a port nothing listens on.
 */

final class PrefixesChanged implements ShouldBroadcastNow
{
    /**
     * @return list<PrivateChannel>
     */
    public function broadcastOn(): array
    {
        return [new PrivateChannel(BroadcastChannel::Settings->value)];
    }
}

final class SavesAndBroadcasts
{
    use RunsInTransactions;

    public function save(string $value, bool $fail = false): void
    {
        $this->transaction(function () use ($value, $fail): void {
            PhotoNumberPrefix::factory()->create(['value' => $value]);
            $this->broadcastAfterCommit(new PrefixesChanged);

            if ($fail) {
                throw new RuntimeException('Saving failed.');
            }
        });
    }
}

beforeEach(function () {
    config([
        'broadcasting.default' => 'reverb',
        'broadcasting.connections.reverb.key' => 'test-key',
        'broadcasting.connections.reverb.secret' => 'test-secret',
        'broadcasting.connections.reverb.app_id' => 'test-app',
        'broadcasting.connections.reverb.options.host' => '127.0.0.1',
        'broadcasting.connections.reverb.options.port' => 1,
        'broadcasting.connections.reverb.options.scheme' => 'http',
        'broadcasting.connections.reverb.options.useTLS' => false,
    ]);
});

it('keeps the save and logs the error when Reverb is unreachable', function () {
    Exceptions::fake();

    (new SavesAndBroadcasts)->save('IMG_');

    expect(PhotoNumberPrefix::query()->where('value', 'IMG_')->exists())->toBeTrue();
    Exceptions::assertReported(BroadcastException::class);
});

it('does not try to broadcast when the transaction rolls back', function () {
    Exceptions::fake();

    expect(fn () => (new SavesAndBroadcasts)->save('IMG_', fail: true))->toThrow(RuntimeException::class);

    expect(PhotoNumberPrefix::query()->exists())->toBeFalse();
    Exceptions::assertNotReported(BroadcastException::class);
});

it('broadcasts during the request, never through the queue', function () {
    Queue::fake();
    Exceptions::fake();

    (new SavesAndBroadcasts)->save('IMG_');

    Queue::assertNothingPushed();
    // The immediate attempt reached the (unreachable) Reverb server.
    Exceptions::assertReported(BroadcastException::class);
});
