# T-024 — Own Account Settings

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-006, T-007 |
| Related | T-008 (accounts screen: the owner / super admin change other people's accounts), T-021 (user menu links here) |
| References | PRD 03 D3-18, D3-29, D3-30, D3-33 and the permission table ("Change own login method and PIN / password", "Edit own name and username"); schema.md `users`; architecture.md §5, §6; TDR-009, TDR-010, TDR-011, TDR-018 |
| Design | [My account settings](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-MyAccount) — screen designs canvas, added 2026-12-17. **Every state:** [T-024 · إعدادات حسابي](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T024) — screens by task (each state, dark, English, phone width). **In the workflow:** [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Users can't change anything about their own account. Staff, the studio owner and the super admin can't edit their own name and username (PRD 03 D3-33), and the studio owner and super admin can't choose between a PIN and a password or set a new one (D3-30). The starter kit's own settings pages (profile email, password change) don't match these rules and are removed in T-006.

Split from T-006 (step 7c) and T-008 (step 5b) on 2026-12-12, so that the one "own account settings" screen is planned in one task.

## WHY — why it matters, and why now

The first super admin comes from the seeder with a password from `.env`, and PRD 03 D3-29 says they can change it after logging in. The owner and super admin pick their login method themselves (D3-18, D3-30), and every user keeps their own name and username current (D3-33); without this screen those changes need the server.

## HOW — how we will solve it

### Outcome

Every user except "عميل" has an account-settings screen for their own account: they edit their name and username, and the studio owner and super admin also choose PIN or password and set the new one, which is then used at login.

### Scope

In:
- The own account-settings screen: name, username, and (owner / super admin) login method + new PIN or password.
- Activity log and live updates for every change.
- **Added (2026-12-17, moved from T-021):** the link to this screen in the PC user menu (T-021's shell).

Out:
- Changing other people's accounts, resetting their PINs / passwords (T-008).
- The login screen itself and the super admin reset command (T-006).
- ~~The user-menu link to this screen (T-021).~~ Moved into this task (2026-12-17).

### Data changes

None. Writes `users.name`, `users.username`, `users.pin`, `users.password` for the logged-in user only (schema.md `users`).

### Steps

1. **Access** (PRD 03 permission table): "Edit own name and username" — super admin, studio owner, staff. "Change own login method and PIN / password" — super admin and studio owner only. The **"عميل"** account has no account settings at all (D3-33). Checked in the Form Request through a policy (architecture.md §6).
2. **Name and username** (D3-33): each user edits **only their own**; username stays unique.
3. **Login method** (D3-18, D3-30): owner and super admin choose **PIN** (4 digits, English digits) or **password**, and type the new one. It is stored hashed (TDR-009) and is the one used at the next login (T-006). Staff and "عميل" PINs are changed only by the owner / super admin from the accounts screen (T-008).
4. **Validation** (Form Requests): username unique; PIN exactly 4 English digits; password required when the password method is chosen.
5. **Layers** (architecture.md §6): Form Request → controller → service contract → service → `UserRepositoryContract` → repository; one transaction with the activity row.
6. **Activity log** (D3-24, TDR-011): name / username changes (old and new values) and login-method changes (method only, never the PIN or password) through `ActivityLogService`.
7. **Live updates** (TDR-018): broadcast on the accounts channel after commit, so an open accounts screen (T-008) shows the new name / username.
8. Tests: Pest for each permission (staff can edit name / username but not the login method; "عميل" refused), unique username, PIN / password validation, login with the new method after a change, activity rows without secrets, broadcast; Vitest for the settings form; Playwright: owner switches from PIN to password → logs out → logs in with the password.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

**Decided while building (2026-12-23, with the user):**
- **URL and label:** `GET /account` (`account.edit`), `PATCH /account/profile` (`account.profile.update`), `PUT /account/login` (`account.login.update`); the user-menu item, breadcrumb and title read «إعدادات حسابي» / "My account settings", as the design shows (architecture.md §4, PRD 03 D3-60).
- **Confirmation field:** built as the design shows; the server refuses a mismatch with «التأكيد مش زي اللي كتبته.» / "The confirmation doesn't match." (D3-60, TDR-009).
- **Activity and live events:** `account.profile_updated` (only the changed name / username, old and new) and `account.login_changed` (old and new method, every save), in the «الحسابات» group; the same names are broadcast on the `accounts` channel (TDR-011, TDR-018).
- **By permission:** the screen opens with either own-account permission; each card shows with its own permission; a password is offered only to super admin and studio owner accounts; without the login permission the staff note is shown (D3-60, TDR-009).
- **Name and username rules:** the accounts screen's rules and messages (TDR-009).
- **Password length:** at most 255 characters, as TDR-009 (not the design's 128).
- **From the review (2026-12-25):** a typed PIN or password is not trimmed and never flashed to the session (TDR-009); a live reload that arrives after logout doesn't change the page after login (TDR-018).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Staff, owner and super admin edit their own name and username; usernames stay unique; "عميل" has no account settings — tested (`tests/Feature/Accounts/OwnAccountTest.php`: "name and username", "the screen").
- [x] Owner and super admin switch between PIN and password, and log in with the chosen method — tested (`OwnAccountTest.php` "login method"; `tests/e2e/own-account.spec.ts`).
- [x] Staff can't change their own PIN — tested (`OwnAccountTest.php` "refuses staff changing their own PIN"; Vitest `pages/account/__tests__/edit.test.tsx`).
- [x] Every change is in the activity log (no secrets in it); open accounts screens update live — tested (`OwnAccountTest.php` activity and broadcast tests; Vitest `pages/accounts/__tests__/index.test.tsx` "live updates").
- [x] Definition of Done (tasks/README.md) met: `composer check`, `npm run build` and `npm run test:e2e` pass (2026-12-23); every state of the T-024 board checked against the design.
