<?php

namespace App\Http\Controllers;

use App\Contracts\Services\AccountServiceContract;
use App\Contracts\Services\RoleServiceContract;
use App\Exceptions\AccountUsesPasswordException;
use App\Http\Requests\Accounts\ChangeAccountRoleRequest;
use App\Http\Requests\Accounts\ChangeAccountStatusRequest;
use App\Http\Requests\Accounts\CreateAccountRequest;
use App\Http\Requests\Accounts\ListAccountsRequest;
use App\Http\Requests\Accounts\ResetAccountLoginRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The accounts screen (PRD 03, T-008, T-017). Thin: the Form Requests
 * validate and authorize, the services do the work (architecture.md §6).
 */
class AccountController extends Controller
{
    public function __construct(
        private readonly AccountServiceContract $accounts,
        private readonly RoleServiceContract $roles,
    ) {}

    public function index(ListAccountsRequest $request): Response
    {
        $abilities = $request->abilities();

        return Inertia::render('accounts/index', [
            'accounts' => $this->accounts->list($request->withSuperAdmins()),
            'abilities' => $abilities,
            // The roles created later, for the super admin's role choices (D3-39).
            'laterRoles' => $abilities->changeRoles ? $this->roles->laterRoleNames() : [],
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

    public function changeRole(ChangeAccountRoleRequest $request): RedirectResponse
    {
        try {
            $this->accounts->changeRole($request->toData());
        } catch (AccountUsesPasswordException) {
            // Shown under the role choice in the dialog (PRD 03 D3-55).
            return back()->withErrors(['role' => __('accounts.role.uses_password')], 'role');
        }

        return back();
    }
}
