# T-006 — Authentication: PIN / Password Login, Sessions, Lockout

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-004, T-005 |
| Related | T-008 (accounts screen), T-024 (own account settings: login method) |
| References | PRD 03 D3-16 – D3-22, D3-25 – D3-29, D3-35; TDR-009; TDR-005 (Fortify / Wayfinder); TDR-011; schema.md `users`; architecture.md §5, §6 |

## WHAT — the problem

Nobody can log in the way PRD 03 describes. The starter kit logs in by email and offers registration, password reset by email, verification, two-factor and delete-account, none of which are in the specs (TDR-009). There is no name dropdown, no 4-digit PIN, no per-role session length and no lockout.

## WHY — why it matters, and why now

Every screen is behind login, and permissions depend on knowing who the user is (PRD 03 D3-16 – D3-22). T-003 removed the starter kit's email-based features and left a plain username + password login, so the PIN login must be built before any feature can be used by a real user.

It comes now in the build order because T-007, T-008, T-010, T-016, T-017, T-019, T-021, T-022, T-024 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Users log in exactly as PRD 03 describes (name dropdown + 4-digit PIN, or password for owner / super admin), sessions follow each role's rule, wrong attempts lock the account, and the starter kit's unused auth features are gone.

### Scope

In:
- Login and logout screens and flow, session rules per role, lockout, super admin reset command, removal of unused starter-kit auth features, login/logout activity logging.

Out:
- Creating accounts and resetting PINs from the accounts screen (T-008).
- Users changing their own name, username and login method (T-024).

### Data changes

None. Uses `users.pin`, `users.password`, `users.is_active`, `users.failed_login_attempts`, `users.locked_until` and the `sessions` table (schema.md `users`; architecture.md §5).

### Steps

1. **Trim Fortify** (TDR-009) — **done in T-003 (2026-12-13)**, because T-003's `users` table no longer has the columns these features use; until this task, login uses username + password: turn off registration, password reset by email, email verification and two-factor authentication. Remove their routes, pages, components and Wayfinder references so the build passes (TDR-005). Remove every starter-kit settings page that isn't in the specs (e.g. profile email, two-factor, **delete account** — deleting is not allowed and not in the PRDs). The password-change page is replaced by the own account-settings screen (T-024). Keep only what the PRDs ask for; the light/dark and language switches come from T-005. **Changed (2026-12-15):** the starter kit's appearance settings page (with `appearance-tabs`, `use-appearance` and `HandleAppearance`) was removed in T-005, where the per-user theme replaced it (DS-21).
2. **Login screen** (D3-16, D3-20):
   - A dropdown of **active users' names**, excluding anyone with the **super admin** role.
   - A way to **type a username** instead (used by the super admin, and when there is no dropdown).
   - One secret field: **4-digit PIN**, or a **password** for owner / super admin accounts that use one (D3-18).
   - Arabic by default, RTL (T-005).
3. **Credential check** (TDR-009): PIN and password are stored hashed and checked against the hash. Disabled users (`is_active = false`) can't log in.
4. **Lockout** (TDR-009, D3-27, schema.md `users`):
   - Each wrong PIN/password increments `failed_login_attempts` on that account.
   - On the **5th** wrong attempt, set `locked_until` = now + **3 minutes**; login refused with a clear message until then.
   - Counter resets to **0** on a successful login and when the lock ends (5 new attempts).
5. **Sessions** (D3-17, D3-18, D3-19, D3-22): database sessions (T-001).
   - **Staff** and **"عميل"**: never expire until logout.
   - **Studio owner** and **super admin**: logged out after **30 minutes** without use.
6. **Logout** for every role.
7. **"عميل" account** logs in with a PIN like staff (D3-25); any staff member may log the tablet in (D3-22). After login, "عميل" lands only on the customer form route (the form itself is T-010).
7b. **First super admin** (D3-29): created by the database **seeder**. The username and initial password come from environment variables (`.env`), never written in the code or committed to git. The seeder also creates the **"عميل" account** (D3-35), its username and PIN also from `.env`.
8. **Super admin reset command** (D3-28, TDR-009): an artisan command that resets the PIN or password of a given user (by username), run on the server.
9. **Activity log** (D3-24, TDR-011): log in, log out, failed attempts and lockouts are recorded through `ActivityLogService`, from auth event listeners.
10. Architecture: login is handled through the Form Request → controller → service → repository path (architecture.md §6).
11. Tests: Pest for every rule above (lockout counts, reset on success / on lock end, disabled users, per-role session expiry, super admin hidden from the list, reset command, activity rows); Playwright for login/logout with PIN and lockout.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] Only login and logout remain from Fortify; no registration, reset-by-email, verification, two-factor or delete-account pages or routes exist; build passes.
- [ ] Login dropdown lists active users except super admins; typing a username works.
- [ ] 4-digit PIN login works for staff and "عميل"; owner / super admin can log in with PIN or password.
- [ ] 5 wrong attempts lock the account for 3 minutes; counter resets after success and after the lock — tested.
- [ ] Staff / "عميل" sessions don't expire; owner / super admin are logged out after 30 minutes idle — tested.
- [ ] Seeder creates the first super admin and the "عميل" account from `.env` values; no credentials in git.
- [ ] Reset command resets a given user's PIN/password.
- [ ] Logins, logouts, failures and lockouts appear in the activity log with TDR-011 fields.
- [ ] Definition of Done (tasks/README.md) met.
