<?php

namespace App\Http\Middleware;

use App\Enums\Role;
use App\Models\User;
use Closure;
use Illuminate\Contracts\Auth\StatefulGuard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sessions never expire (the session lifetime is 10 years), except for the
 * super admin and the studio owner, who are logged out after 30 minutes
 * without a request (PRD 03 D3-17 – D3-19, D3-44; TDR-009). Checked by role,
 * like the super admin bypass: roles created later never expire.
 */
class ExpireIdleSessions
{
    public const int IDLE_MINUTES = 30;

    public const string LAST_ACTIVITY_KEY = 'last_activity_at';

    public function __construct(
        private readonly StatefulGuard $guard,
    ) {}

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->hasAnyRole([Role::SuperAdmin->value, Role::StudioOwner->value])) {
            return $next($request);
        }

        $session = $request->session();
        $lastActivity = $session->get(self::LAST_ACTIVITY_KEY);
        $now = Date::now()->getTimestamp();

        if (is_int($lastActivity) && $now - $lastActivity >= self::IDLE_MINUTES * 60) {
            $this->guard->logout();
            $session->invalidate();
            $session->regenerateToken();

            return redirect()->route('login');
        }

        $session->put(self::LAST_ACTIVITY_KEY, $now);

        return $next($request);
    }
}
