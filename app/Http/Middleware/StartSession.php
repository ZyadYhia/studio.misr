<?php

namespace App\Http\Middleware;

use Illuminate\Contracts\Session\Session;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession as BaseStartSession;

/**
 * Laravel's session, except that a reload a live update started only reads it
 * (TDR-018, T-011).
 *
 * A live reload runs next to the user's own request. Saving its older copy of
 * the session would erase what that request had just put there, such as a
 * refused save's messages, and the page would act as if the save worked. For
 * the same reason it leaves one-time messages to the page they are meant for.
 */
class StartSession extends BaseStartSession
{
    /**
     * @param  Request  $request
     * @param  Session  $session
     * @return Session
     */
    protected function startSession($request, $session)
    {
        $session = parent::startSession($request, $session);

        if ($this->isLiveReload($request)) {
            /** @var list<string> $oneTime */
            $oneTime = $session->get('_flash.old', []);
            $session->forget($oneTime);
        }

        return $session;
    }

    /**
     * @param  Request  $request
     */
    protected function saveSession($request): void
    {
        if (! $this->isLiveReload($request)) {
            parent::saveSession($request);
        }
    }

    private function isLiveReload(Request $request): bool
    {
        return $request->isMethod('GET') && $request->hasHeader(ExpireIdleSessions::LIVE_UPDATE_HEADER);
    }
}
