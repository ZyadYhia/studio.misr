# TDR-010 — Authorization: Roles and Permissions

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-17: two role-name exceptions, T-021; 2026-12-21: accounts screen, T-008; roles screen, T-017; 2026-12-22: seeding again and new permissions, T-035) |

## Context

Roles: super admin, studio owner, staff, "عميل" (tablet). The super admin can create roles and permissions from inside the system, so they must be stored in the database, not hard-coded (PRD 03 D3-2, D3-9).

## Decision

- **Package: `spatie/laravel-permission`**, latest compatible version (TDR-001). Roles and permissions live in the database.
- **Super admin passes every permission check automatically** (a global "allow all" check for the super admin role before any other check).
- Code checks **permissions**, not role names, so new roles can be added later without code changes. The only exceptions are listed under Consequences: the super admin bypass, the fixed "عميل" role kept on the customer form, and the built-in roles' landing page (T-021).

## Consequences

- Things nobody may do, even the super admin (e.g. deleting entries, PRD 00 D12), must be enforced by **not having that feature at all** (no route, no button), not by a permission, because the super admin bypasses permission checks.
- The permission table in PRD 03 becomes the seed data for roles and permissions.
- **In code (T-004, 2026-12-13):** role and permission names are the enums `App\Enums\Role` (`super_admin`, `studio_owner`, `staff`, `client`) and `App\Enums\Permission` (one case per row of PRD 03's table, e.g. `settings.manage`). `Permission::forRole()` is the seed data, written by `RolesAndPermissionsSeeder`. The super admin role is also given every permission, so it passes `hasPermissionTo()` checks too, not only `can()`.
- **Second role-name exception (T-021, 2026-12-17, decided with the user):** the fixed built-in **"عميل"** role (`Role::Client`) is checked by name to keep that account on the customer form only (PRD 01 D1-23, PRD 03 D3-8): it gets no navigation and every other URL redirects to the form. The role never changes (D3-38), so this does not block adding roles later. All other checks stay permission checks.
- **Third role-name exception (T-021, 2026-12-17, decided with the user):** the **landing page after login** (PRD 03 D3-41) is a fixed map for the four built-in roles: staff → "waiting for photo number", studio owner and super admin → printing report, "عميل" → customer form. Any other role, or a built-in role that no longer has the permission for its mapped screen, lands on the first screen in the menu order it may open (design-system.md DS-25). It only picks a page; access is still checked by permission.
- **Accounts screen (T-008, 2026-12-21, decided with the user):** the user doing the action is still checked by permission only. The **account being changed** is told apart by its role, because PRD 03 gives owner accounts their own rules: a studio owner account is reset, disabled and re-enabled with "Disable / re-enable studio owner accounts" (super admin only, D3-28, D3-31); every other account with "Create / disable / re-enable staff accounts" (D3-26, D3-32, D3-47). **Fourth role-name exception:** super admin accounts are never changed from the accounts screen and are listed only for the super admin (D3-49); since the super admin passes every permission check, this is checked by role name in the accounts Form Requests and again in the service.
- **Roles screen (T-017, 2026-12-21, decided with the user):** the user doing the action is checked by permission only ("Create roles and permissions", "Give an account a later-created role / change an account's role"). **Fifth role-name exception:** the **role being changed** is told apart by name — the built-in roles (`App\Enums\Role`) can't be renamed or removed, and the super admin and "عميل" roles' permissions can't be changed (PRD 03 D3-38, D3-40); the super admin passes every permission check, so this is checked in the Form Requests and again in the service. Only the 19 permissions of PRD 03 D3-55 (`Permission::assignable()`) can be given to a role; the other five stay with the super admin alone. spatie's permission cache is cleared after every role or permission change, so the new permissions apply on the next request.
- **Seeding again and new permissions (T-035, 2026-12-22, decided with the user; PRD 03 D3-59):** `RolesAndPermissionsSeeder` can run on a database that is in use. It gives the studio owner and staff roles their defaults (`Permission::forRole()`) only when it creates the role; for a role that exists it adds only the permissions it creates in that same run. The super admin and "عميل" roles are synced every time. **A permission added in a later version ships with its own migration** (written by the task that adds it): it creates the permission, gives it to the built-in roles `Permission::forRole()` lists it for, skips roles that don't exist yet (a first install migrates before it seeds), and clears spatie's permission cache. So the update steps of TDR-017 don't change: they run migrations, not the seeder.
