<?php

namespace App\Http\Controllers;

use App\Contracts\Services\OwnAccountServiceContract;
use App\Http\Requests\OwnAccount\ChangeOwnLoginRequest;
use App\Http\Requests\OwnAccount\ShowOwnAccountRequest;
use App\Http\Requests\OwnAccount\UpdateOwnProfileRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * "My account settings" (PRD 03 D3-29, D3-30, D3-33, D3-60, T-024). Thin:
 * the Form Requests validate and authorize, the service does the work
 * (architecture.md §6).
 */
class OwnAccountController extends Controller
{
    public function __construct(
        private readonly OwnAccountServiceContract $ownAccount,
    ) {}

    public function edit(ShowOwnAccountRequest $request): Response
    {
        return Inertia::render('account/edit', [
            'account' => $this->ownAccount->show(),
            'abilities' => $request->abilities(),
        ]);
    }

    public function updateProfile(UpdateOwnProfileRequest $request): RedirectResponse
    {
        $this->ownAccount->updateProfile($request->toData());

        return back();
    }

    public function changeLogin(ChangeOwnLoginRequest $request): RedirectResponse
    {
        $this->ownAccount->changeLogin($request->toData());

        return back();
    }
}
