<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Input\ChangeOwnLoginData;
use App\DataTransferObjects\Input\UpdateOwnProfileData;
use App\DataTransferObjects\Output\OwnAccountData;

/**
 * "My account settings": the logged-in user changes their own name, username
 * and login (PRD 03 D3-29, D3-30, D3-33, D3-60). Who may do what is checked
 * before, in the Form Requests. Every change is logged and broadcast on the
 * `accounts` channel (TDR-011, TDR-018).
 */
interface OwnAccountServiceContract
{
    public function show(): OwnAccountData;

    /**
     * Saves the name and username; writes `account.profile_updated` with only
     * the fields that changed, and nothing when none did.
     */
    public function updateProfile(UpdateOwnProfileData $data): void;

    /**
     * Sets the new PIN or password and clears the other one (TDR-009); writes
     * `account.login_changed` with the old and new method, never the secret.
     */
    public function changeLogin(ChangeOwnLoginData $data): void;
}
