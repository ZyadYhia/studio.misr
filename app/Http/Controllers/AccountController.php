<?php

namespace App\Http\Controllers;

use App\Contracts\Services\AccountServiceContract;
use App\Http\Requests\Accounts\ChangeAccountStatusRequest;
use App\Http\Requests\Accounts\CreateAccountRequest;
use App\Http\Requests\Accounts\ListAccountsRequest;
use App\Http\Requests\Accounts\ResetAccountLoginRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The accounts screen (PRD 03, T-008). Thin: the Form Requests validate and
 * authorize, the service does the work (architecture.md §6).
 */
class AccountController extends Controller
{
    public function __construct(
        private readonly AccountServiceContract $accounts,
    ) {}

    public function index(ListAccountsRequest $request): Response
    {
        return Inertia::render('accounts/index', [
            'accounts' => $this->accounts->list($request->withSuperAdmins()),
            'abilities' => $request->abilities(),
        ]);
    }

    public function store(CreateAccountRequest $request): RedirectResponse
    {
        $this->accounts->create($request->toData());

        return back();
    }

    public function disable(ChangeAccountStatusRequest $request): RedirectResponse
    {
        $this->accounts->disable($request->accountId());

        return back();
    }

    public function enable(ChangeAccountStatusRequest $request): RedirectResponse
    {
        $this->accounts->enable($request->accountId());

        return back();
    }

    public function resetLogin(ResetAccountLoginRequest $request): RedirectResponse
    {
        $this->accounts->resetLogin($request->toData());

        return back();
    }
}
