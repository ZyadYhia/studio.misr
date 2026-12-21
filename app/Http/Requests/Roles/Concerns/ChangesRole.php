<?php

namespace App\Http\Requests\Roles\Concerns;

use App\Enums\Role as BuiltInRole;
use Spatie\Permission\Models\Role;

/**
 * A request about one role (`{role}` in the URL). The built-in roles are told
 * apart by name, the fifth role-name exception of TDR-010: the super admin
 * passes every permission check, so the protected roles are refused here
 * (PRD 03 D3-38, D3-40).
 */
trait ChangesRole
{
    public function role(): Role
    {
        $role = $this->route('role');

        assert($role instanceof Role);

        return $role;
    }

    /**
     * Role IDs are integers (TDR-006); spatie types them as int|string.
     */
    public function roleId(): int
    {
        return (int) $this->role()->id;
    }

    protected function roleIsBuiltIn(): bool
    {
        return BuiltInRole::tryFrom($this->role()->name) !== null;
    }

    /**
     * The super admin and "عميل" roles' permissions never change (D3-38).
     */
    protected function roleIsFixed(): bool
    {
        return in_array(BuiltInRole::tryFrom($this->role()->name), [BuiltInRole::SuperAdmin, BuiltInRole::Client], true);
    }
}
