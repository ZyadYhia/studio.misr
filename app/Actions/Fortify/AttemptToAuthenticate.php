<?php

namespace App\Actions\Fortify;

use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Actions\AttemptToAuthenticate as FortifyAttemptToAuthenticate;

/**
 * Fortify's login step, with wrong details sent back under their own `failed`
 * key instead of the username field's, so the login page shows them as the
 * destructive Alert above the form (design-system.md DS-28), the same way the
 * lock comes back under `locked`. Fortify's timing guard and `Failed` event
 * are kept.
 */
class AttemptToAuthenticate extends FortifyAttemptToAuthenticate
{
    /**
     * @param  Request  $request
     *
     * @throws ValidationException
     */
    protected function throwFailedAuthenticationException($request): never
    {
        $this->limiter->increment($request);

        throw ValidationException::withMessages([
            'failed' => [trans('auth.failed')],
        ]);
    }
}
