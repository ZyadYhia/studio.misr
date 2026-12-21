<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Contracts\Auth\StatefulGuard;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * An account disabled while it is logged in is logged out on its next
 * request and sent to the login page (PRD 03 D3-50, TDR-009). Staff and
 * "عميل" sessions never expire, so without this a disabled account would
 * keep working until it logs out.
 */
class LogOutDisabledAccounts
{
    public function __construct(
        private readonly StatefulGuard $guard,
    ) {}

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User && ! $user->is_active) {
            $this->guard->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            // 303, not 302: this runs before Inertia's middleware, which
            // would otherwise turn a 302 after PUT / PATCH / DELETE into a
            // 303. On a 302 the browser repeats the PATCH against /login.
            return redirect()->route('login', status: 303);
        }

        return $next($request);
    }
}
