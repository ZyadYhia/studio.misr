# T-017 — Roles and Permissions Management (Super Admin)

| | |
|---|---|
| Status | To do — 4 open questions |
| Type | Feature |
| Depends on | T-004, T-006, T-007, T-008 |
| Related | T-008 (assigning a role to an account), T-021 (menu by permission) |
| References | PRD 00 D8; PRD 03 D3-1, D3-2, D3-9, D3-24 and the permission table ("Create roles and permissions", "Delete entries"); architecture.md §4 "Roles & permissions", §6; schema.md spatie tables; TDR-010, TDR-011, TDR-018 |

## WHAT — the problem

Roles and permissions only come from the seeder. The super admin can't create roles or change their permissions from inside the system, although PRD 00 D8 and PRD 03 D3-2, D3-9 require roles that can grow later.

## WHY — why it matters, and why now

PRD 03 D3-2 asks that roles grow without code changes; this screen is the place where that happens.

## HOW — how we will solve it

### Outcome

The super admin can manage roles and permissions from inside the system, so roles can grow later without code changes (D3-2), while the rules nobody may break (no deleting entries) stay impossible.

### Scope

In:
- A roles & permissions screen for the super admin: list roles with their permissions, create a role, give / take permissions from a role.
- Activity log and live updates for every change.

Out:
- "Change the system core" (D3-9): not a screen; it means code changes by the super admin (Zyad).
- Debugging / monitoring tools (TDR-012, deferred).
- Assigning a role while creating an account: the accounts screen (T-008), extended here only if open question 3 says so.

### Data changes

None. Writes the spatie tables `roles`, `permissions`, `role_has_permissions` (schema.md).

### Steps

1. **Access** (D3-9): permission "Create roles and permissions" — super admin only. The studio owner can't open the screen or receive its updates (403 in the Form Request, channel refused).
2. **Roles list:** every role (super admin, studio owner, staff, "عميل", and any created later) with its permissions, names translated (TDR-013).
3. **Create a role** (D3-2): name (unique), then choose its permissions from the existing permissions list.
4. **Change a role's permissions:** tick / untick permissions; saved in spatie's tables (TDR-010). The permissions are the ones seeded from PRD 03's table (T-004).
5. **Protected rules** (TDR-010 consequence):
   - The **super admin** role is never edited or removed from the screen; it always passes every check.
   - There is **no "delete entries" permission** and no feature behind it; this screen can't create one that does anything (D3-7, PRD 00 D12).
   - The **"عميل"** role stays limited to the customer form (D3-8): what may change for it is answered in open question 2.
6. **Code checks permissions, never role names** (TDR-010): after this task, a grep for role-name checks in policies / Form Requests finds none (except the super admin bypass).
7. **Layers:** Form Request → controller → `RoleServiceContract` → service (one transaction per change) → `RoleRepositoryContract` / `PermissionRepositoryContract` → repositories; output DTOs to the page.
8. **Permission cache:** spatie's permission cache is cleared after every change so the new permissions apply on the next request.
9. **Activity log** (D3-24): "role created", "role permissions changed" (old / new permission lists) through `ActivityLogService`.
10. **Live updates** (TDR-018): open roles screens refresh; users whose permissions changed get the new menu on their next reload.
11. Tests: Pest for access (super admin only), create role, change permissions, super admin role protected, "عميل" limits, permission cache cleared, activity rows, broadcasts; Vitest for the permissions checklist; Playwright for: super admin creates a role with some permissions → a user with that role can open only those screens.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

1. **"Create permissions":** a new permission only does something if the code checks it. Does the super admin need to create **new permissions** from the screen, or only **create roles and combine the existing permissions** (the ones from PRD 03's table)?
2. **Built-in roles:** may the super admin change the permissions of the built-in roles (studio owner, staff, "عميل") from the screen, or are those fixed by PRD 03's table and only new roles are editable?
3. **Using a new role:** how does a user get a new role? (e.g. a role choice in the accounts screen, T-008, when creating an account, and/or changing an existing account's role.) Who may assign it: super admin only, or the owner too?
4. **Removing:** can a role be renamed or removed? If removed while users have it, what happens to them?

## Acceptance criteria

- [ ] Only the super admin can open the screen and change roles / permissions — tested.
- [ ] A new role can be created and given permissions; it works on the next request — tested.
- [ ] The super admin role can't be edited; no "delete entries" ability can be created — tested.
- [ ] Policies and Form Requests check permissions only, never role names.
- [ ] Every change is in the activity log with old / new values; open screens update live — tested.
- [ ] Answers to the open questions are recorded in PRD 03 / TDR-010 before building.
- [ ] Definition of Done (tasks/README.md) met.
