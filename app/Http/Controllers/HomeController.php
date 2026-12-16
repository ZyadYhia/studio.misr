<?php

namespace App\Http\Controllers;

use App\Navigation\Navigation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * "/" and the page after login: a logged-in user goes to their landing page
 * (PRD 03 D3-41), a guest to the login page. A user whose permissions open
 * no screen sees the 403 page without a way back (design-system.md DS-25).
 */
class HomeController extends Controller
{
    public function __invoke(Request $request, Navigation $navigation): RedirectResponse|Response
    {
        $user = $request->user();

        if ($user === null) {
            return redirect()->route('login');
        }

        $landing = $navigation->landingUrl($user);

        if ($landing === null) {
            abort(403);
        }

        return redirect($landing);
    }
}
