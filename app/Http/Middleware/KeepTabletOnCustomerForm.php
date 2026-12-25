<?php

namespace App\Http\Middleware;

use App\Enums\Screen;
use App\Models\User;
use App\Navigation\Navigation;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * The "عميل" tablet account can open only the customer form (PRD 01 D1-23,
 * PRD 03 D3-8): any other URL redirects to it. The allow-list is the form,
 * logout, the light/dark save of the tablet layout (DS-9) and the form's save
 * (T-010, TDR-010).
 */
class KeepTabletOnCustomerForm
{
    /**
     * @var list<string>
     */
    public const array ALLOWED_ROUTES = [
        Screen::CustomerEntry->value,
        'entries.store',
        'logout',
        'preferences.theme.update',
    ];

    public function __construct(
        private readonly Navigation $navigation,
    ) {}

    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User
            && $this->navigation->isTabletOnly($user)
            && ! in_array($request->route()?->getName(), self::ALLOWED_ROUTES, true)) {
            return redirect()->route(Screen::CustomerEntry->value);
        }

        return $next($request);
    }
}
