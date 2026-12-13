# TDR-010 — Authorization: Roles and Permissions

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Context

Roles: super admin, studio owner, staff, "عميل" (tablet). The super admin can create roles and permissions from inside the system, so they must be stored in the database, not hard-coded (PRD 03 D3-2, D3-9).

## Decision

- **Package: `spatie/laravel-permission`**, latest compatible version (TDR-001). Roles and permissions live in the database.
- **Super admin passes every permission check automatically** (a global "allow all" check for the super admin role before any other check).
- Code checks **permissions**, not role names, so new roles can be added later without code changes.

## Consequences

- Things nobody may do, even the super admin (e.g. deleting entries, PRD 00 D12), must be enforced by **not having that feature at all** (no route, no button), not by a permission, because the super admin bypasses permission checks.
- The permission table in PRD 03 becomes the seed data for roles and permissions.
- **In code (T-004, 2026-12-13):** role and permission names are the enums `App\Enums\Role` (`super_admin`, `studio_owner`, `staff`, `client`) and `App\Enums\Permission` (one case per row of PRD 03's table, e.g. `settings.manage`). `Permission::forRole()` is the seed data, written by `RolesAndPermissionsSeeder`. The super admin role is also given every permission, so it passes `hasPermissionTo()` checks too, not only `can()`.
