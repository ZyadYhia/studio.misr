<?php

use App\Services\Concerns\RunsInTransactions;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;

/*
 * The transaction / broadcast pattern services follow (TDR-018).
 */

final class SomethingChanged
{
    public function __construct(public string $what = 'entry') {}
}

final class ServiceUsingTransactions
{
    use RunsInTransactions;

    public function save(bool $fail = false): void
    {
        $this->transaction(function () use ($fail): void {
            $this->broadcastAfterCommit(new SomethingChanged);

            if ($fail) {
                throw new RuntimeException('Saving failed.');
            }
        });
    }
}

it('broadcasts only after the transaction commits', function () {
    Event::fake([SomethingChanged::class]);

    (new ServiceUsingTransactions)->save();

    Event::assertDispatched(SomethingChanged::class);
});

it('does not broadcast when the transaction rolls back', function () {
    Event::fake([SomethingChanged::class]);

    expect(fn () => (new ServiceUsingTransactions)->save(fail: true))->toThrow(RuntimeException::class);

    Event::assertNotDispatched(SomethingChanged::class);
});

it('reports a broadcasting failure without failing the saved change', function () {
    Exceptions::fake();
    Event::listen(SomethingChanged::class, fn () => throw new RuntimeException('Reverb is down.'));

    (new ServiceUsingTransactions)->save();

    Exceptions::assertReported(fn (RuntimeException $exception) => $exception->getMessage() === 'Reverb is down.');
});
