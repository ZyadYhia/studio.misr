# T-008 — Accounts Management

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-006, T-007 |
| Related | T-024 (own account settings), T-017 (roles; assigning a new role) |
| References | PRD 03 D3-11, D3-13 – D3-15, D3-21, D3-26, D3-28, D3-31 – D3-35 and the permission table; schema.md `users`; TDR-010, TDR-011, TDR-018; architecture.md §4 "Accounts", §5, §6 |
| Design | [Accounts](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Accounts) — screen designs canvas, added 2026-12-17. **Every state:** [T-008 · الحسابات](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T008) — screens by task (each state, dark, English, phone width). **In the workflow:** [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Accounts can only come from the seeder. The studio owner and the super admin have no screen to create staff, owner and "عميل" accounts, disable or re-enable them, or reset PINs / passwords as PRD 03 allows (D3-11, D3-14, D3-26, D3-31, D3-32, D3-34, D3-35).

## WHY — why it matters, and why now

Every staff member needs their own (or a shared) account to work, and a forgotten PIN or a staff member who leaves must be handled without code changes (PRD 03 D3-11, D3-13, D3-26).

It comes now in the build order because T-017 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

The studio owner and the super admin can manage accounts from an accounts screen exactly as PRD 03 allows: create and disable staff accounts, create owner accounts, and reset PINs / passwords.

### Scope

In:
- Accounts list, create staff, create owner, disable staff, reset PIN / password, live updates, activity log.

Out:
- Creating roles and permissions (super admin feature, T-017).
- Users editing their own name and username (T-024).

### Data changes

None. Writes `users` (schema.md `users`) and role assignments in `model_has_roles`.

### Steps

1. **Accounts screen** (owner and super admin only, by permission): list of accounts with name, username, role, active / disabled.
2. **Create staff account** (D3-11): by studio owner or super admin. Fields from schema.md `users` (name, username, 4-digit PIN). Role: staff.
3. **Create studio owner account** (D3-14): by super admin or any studio owner. Owner may get a PIN or a password (D3-18).
3b. **Create "عميل" account** (D3-35): by super admin or studio owner, at any time (the first one comes from the seeder, T-006).
4. **Disable staff account** (D3-11): by owner or super admin. **Disable owner account** (D3-31): by super admin only. Disabled accounts can't log in (T-006); accounts are never deleted (schema.md, RESTRICT).
5. **Reset PIN / password** (D3-26, D3-28):
   - Staff PIN: reset by owner or super admin.
   - Owner PIN/password: reset by super admin only.
   - "عميل" PIN: reset by owner or super admin (D3-32).
5b. **Re-enable a disabled account** (D3-34): staff accounts by owner or super admin; owner accounts by super admin only; super admin can disable / re-enable any account.
6. **Shared staff account** is allowed (D3-13): nothing prevents creating one account used by several people.
7. Staff can't create any accounts (D3-15) — enforced by permission in the Form Request.
8. Validation (Form Requests): username unique; PIN exactly 4 digits (English digits); required fields per schema.md.
9. Every action logged through `ActivityLogService` (D3-24); every change broadcast to the accounts channel (T-007) so open accounts screens update live (TDR-018).
10. Tests: Pest for each permission rule (who can create / disable / reset what), validation, activity rows, broadcasts; Playwright for creating a staff account and logging in with it.

**Added (2026-12-17, T-021):** the route `/accounts` (name `accounts.index`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

**Decided while building (2026-12-21, with the user):**

- **"عميل" and later-role accounts** (steps 4, 5, 5b): managed like staff — the owner and the super admin can reset, disable and re-enable them, checked with the staff-accounts permission. Recorded in PRD 03 D3-47.
- **Owner login reset** (step 5): the super admin chooses PIN or password, as on creation; everyone else gets a PIN. Recorded in PRD 03 D3-48.
- **Super admin rows** (step 1): hidden from owners, no actions for anyone on the screen. Recorded in PRD 03 D3-49.
- **Disabled while logged in** (step 4): logged out on the next request by a `LogOutDisabledAccounts` middleware. Recorded in PRD 03 D3-50 and TDR-009.
- **Username and secret rules** (step 8): `^[a-z0-9._-]+$`, lowercase, unique ignoring case, max 255; name required, max 255; PIN 4 English digits; password `Password::defaults()`. Recorded in TDR-009 and schema.md `users`.
- **Names** (step 9): activity `account.created`, `account.disabled`, `account.enabled`, `auth.login_reset`; events `account.created`, `account.disabled`, `account.enabled`, `account.login_reset` on the `accounts` channel. Recorded in TDR-011 and TDR-018.
- **Role change in the design** (the per-row «الدور» button, its dialog, and later-created roles in the create dialog's role list) is T-017 step 5c, not built here. The create dialog's role list here is staff, studio owner and "عميل".
- **E2E accounts** (review, 2026-12-21): the accounts made by the end-to-end test (`e2e-…`) are deleted after the run by a Playwright global teardown, with their sessions, roles and activity rows. Recorded in TDR-014.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Owner and super admin can create staff accounts and disable them; staff can't create any account — tested (`tests/Feature/Accounts/AccountsTest.php` "creating accounts", "disabling and re-enabling"; `tests/e2e/accounts.spec.ts`).
- [x] Super admin and owners can create owner accounts; only the super admin can disable an owner account — tested (`AccountsTest.php`).
- [x] Staff PIN reset by owner / super admin; owner PIN/password reset by super admin only — tested (`AccountsTest.php` "resetting logins").
- [x] No account is ever deleted (no delete route; `AccountsTest.php` "has no way to delete an account").
- [x] Every action is in the activity log; open accounts screens update live (activity rows and `account.*` events asserted in `AccountsTest.php`; the page reloads on them through `useLiveReload`).
- [x] Definition of Done (tasks/README.md) met: `composer check`, `npm run build` and `npm run test:e2e` pass; every state on the T008 board checked against the built screen on 2026-12-21.
