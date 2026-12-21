# T-017 — Roles and Permissions Management (Super Admin)

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-004, T-006, T-007, T-008 |
| Related | T-008 (assigning a role to an account), T-021 (menu by permission) |
| References | PRD 00 D8; PRD 03 D3-1, D3-2, D3-9, D3-24, D3-37 – D3-41 and the permission table ("Create roles and permissions", "Delete entries"); architecture.md §4 "Roles & permissions", §6; schema.md spatie tables; TDR-010, TDR-011, TDR-018 |
| Design | [Roles & permissions](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Roles) · [Accounts (role choice)](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Accounts) — screen designs canvas, added 2026-12-17. **Every state:** [T-017 · الأدوار والصلاحيات](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T017) — screens by task (each state, dark, English, phone width). **In the workflow:** [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Roles and permissions only come from the seeder. The super admin can't create roles or change their permissions from inside the system, although PRD 00 D8 and PRD 03 D3-2, D3-9 require roles that can grow later.

## WHY — why it matters, and why now

PRD 03 D3-2 asks that roles grow without code changes; this screen is the place where that happens.

## HOW — how we will solve it

### Outcome

The super admin can manage roles and permissions from inside the system, so roles can grow later without code changes (D3-2), while the rules nobody may break (no deleting entries) stay impossible.

### Scope

In:
- A roles & permissions screen for the super admin: list roles with their permissions, create a role, give / take permissions from a role, rename a later-created role, remove an unused later-created role.
- A role choice on the accounts screen (T-008) when creating or editing an account (D3-39).
- Activity log and live updates for every change.

Out:
- "Change the system core" (D3-9): not a screen; it means code changes by the super admin (Zyad).
- Debugging / monitoring tools (TDR-012, deferred).

### Data changes

None. Writes the spatie tables `roles`, `permissions`, `role_has_permissions` (schema.md).

### Steps

1. **Access** (D3-9): permission "Create roles and permissions" — super admin only. The studio owner can't open the screen or receive its updates (403 in the Form Request, channel refused).
2. **Roles list:** every role (super admin, studio owner, staff, "عميل", and any created later) with its permissions, names translated (TDR-013).
3. **Create a role** (D3-2, D3-37): name (unique), then choose its permissions from the existing permissions list. No new permissions are created from the screen.
4. **Change a role's permissions** (D3-38): allowed for studio owner, staff and later-created roles; tick / untick permissions; saved in spatie's tables (TDR-010). The permissions are the ones seeded from PRD 03's table (T-004).
5. **Protected rules** (TDR-010 consequence):
   - The **super admin** role is never edited or removed from the screen; it always passes every check.
   - There is **no "delete entries" permission** and no feature behind it; this screen can't create one that does anything (D3-7, PRD 00 D12).
   - The **"عميل"** role stays fixed to the customer form (D3-8, D3-38): its permissions can't be changed from the screen.
5b. **Rename / remove** (D3-40): a later-created role can be renamed (name stays unique) and removed only when no account has it (refused in the service otherwise). Built-in roles can't be renamed or removed.
5c. **Assigning roles** (D3-39): extend T-008's accounts screen with a role choice when creating or editing an account. Only the super admin can pick a later-created role or change an existing account's role (permission "Give an account a later-created role / change an account's role"); the owner keeps the D3-11 / D3-14 / D3-35 choices.
6. **Code checks permissions, never role names** (TDR-010): after this task, a grep for role-name checks in policies / Form Requests finds none (except the super admin bypass).
7. **Layers:** Form Request → controller → `RoleServiceContract` → service (one transaction per change) → `RoleRepositoryContract` / `PermissionRepositoryContract` → repositories; output DTOs to the page.
8. **Permission cache:** spatie's permission cache is cleared after every change so the new permissions apply on the next request.
9. **Activity log** (D3-24): "role created", "role permissions changed" (old / new permission lists) through `ActivityLogService`.
10. **Live updates** (TDR-018): open roles screens refresh; users whose permissions changed get the new menu on their next reload.
11. Tests: Pest for access (super admin only), create role, change permissions, owner / staff editable, super admin and "عميل" roles protected, rename, remove only when unused, role assignment on the accounts screen (super admin only), permission cache cleared, activity rows, broadcasts; Vitest for the permissions checklist; Playwright for: super admin creates a role with some permissions → a user with that role can open only those screens.

**Added (2026-12-17, T-021):** the route `/roles` (name `roles.index`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Creating permissions** (open question 1): no — the screen creates roles and combines the existing permissions; new permissions come with code. Recorded in PRD 03 D3-37.
- **Built-in roles** (open question 2): studio owner and staff are editable; "عميل" stays fixed to the customer form; super admin never editable. Recorded in PRD 03 D3-38.
- **Using a new role** (open question 3): a role is chosen on the accounts screen (T-008) when creating or editing an account; only the super admin can give a later-created role or change an account's role. Recorded in PRD 03 D3-39 and the permission table.
- **Renaming / removing** (open question 4): later-created roles can be renamed, and removed only when no account has them; built-in roles can't be renamed or removed. Recorded in PRD 03 D3-40.
- **Landing page for a later-created role:** the first menu screen its permissions allow (PRD 03 D3-41; built in T-021).

**Decided while building (2026-12-21, with the user):**

- **Base branch:** `task-T017` starts from `task-T016` (not merged into `main` yet), so the role actions get their activity group now; T-017's PR goes in after T-016's.
- **Permissions in the checklist** (steps 3, 4): only the 19 permissions of the Roles design; the five super-admin-only permissions can't be given to any role, refused on the server too. Recorded in PRD 03 D3-55 and TDR-010.
- **Owner with a password moved to a PIN-only role** (step 5c): refused with a message; the super admin resets the login to a PIN first. Which accounts and roles the «الدور» dialog offers follows the Accounts design (not super admin or "عميل" accounts; staff, studio owner or a later role). Recorded in PRD 03 D3-56.
- **Role names** (steps 3, 5b): trimmed, required, max 255, unique, not a built-in role's label in either language, with the two error texts. Recorded in PRD 03 D3-57.
- **Saving** (step 4): ticks are saved with the «حفظ الصلاحيات» button, as the design shows. Recorded in PRD 03 D3-58.
- **Names** (steps 9, 10): activity `role.created`, `role.permissions_changed`, `role.renamed`, `role.deleted`, `account.role_changed`; events `roles.changed` (roles channel) and `account.role_changed` (accounts channel). Recorded in TDR-011 and TDR-018.
- **Activity group:** a 13th group «الأدوار والصلاحيات» / "Roles & permissions" for the `role.*` actions; `account.role_changed` in «الحسابات». Recorded in PRD 03 D3-51 (changed) and TDR-011.
- **Role rows in the history:** outline badge (design-system.md DS-33); the subject is the role's name; permission lists shown as translated labels; action names «إنشاء دور», «تغيير صلاحيات دور», «إعادة تسمية دور», «حذف دور», «تغيير دور حساب» (and English). Recorded in PRD 03 D3-53.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [x] Only the super admin can open the screen and change roles / permissions — tested. *(RolesTest "access"; e2e roles.spec.ts)*
- [x] A new role can be created and given permissions; it works on the next request — tested. *(RolesTest "creating a role" and "changing permissions", incl. the cache cleared; e2e roles.spec.ts: the new account opens only the ticked screen)*
- [x] The super admin role can't be edited; no "delete entries" ability can be created — tested. *(RolesTest: fixed roles refused, only the 19 assignable permissions, no entry DELETE route or permission)*
- [x] Policies and Form Requests check permissions only, never role names. *(RolePolicy arch test; the acting user is checked by permission everywhere — the role / account being changed is told apart by name only under the exceptions recorded in TDR-010)*
- [x] Every change is in the activity log with old / new values; open screens update live — tested. *(RolesTest: role.* and account.role_changed rows, RolesChanged / AccountRoleChanged dispatched, history subjects; Vitest: live reload channels)*
- [x] Later-created roles can be renamed and removed only when unused; built-in roles can't — tested. *(RolesTest "renaming and removing"; Vitest delete disabled; e2e roles.spec.ts)*
- [x] Only the super admin can give an account a later-created role or change its role, on the accounts screen — tested. *(RolesTest "the role choice on the accounts screen"; AccountsTest; e2e roles.spec.ts)*
- [x] Definition of Done (tasks/README.md) met. *(composer check, npm run build and Playwright pass; every T017 board state checked on the local site)*
