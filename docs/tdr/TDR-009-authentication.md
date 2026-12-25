# TDR-009 — Authentication

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-15: login method, Fortify wiring, messages, sessions, seeder, reset command, T-006; 2026-12-21: disabled accounts logged out, usernames, accounts screen, T-008; 2026-12-23: own account settings, T-024; 2026-12-25: typed secrets not trimmed or flashed, T-024) |

## Context

Business rules (PRD 03): accounts are created only by the super admin and studio owners; staff and the "عميل" tablet account log in by picking a name (or typing the username) + PIN; super admin is not in the dropdown; staff/"عميل" sessions never expire; super admin and owner sessions expire after 30 minutes of no use and they choose PIN or password. The app runs offline, with no email.

The project starts from Laravel's React starter kit, which ships **Laravel Fortify** with registration, password reset by email, email verification and two-factor authentication (TDR-005).

## Decision

- **Keep only login and logout.** Turn off in Fortify: registration, password reset by email, email verification, two-factor authentication. Remove their routes and pages from the frontend too (Wayfinder fails the build if references remain, per Laravel docs).
- **Forgotten PIN:** the studio owner or the super admin resets it from the accounts screen.
- **Forgotten owner PIN/password:** the super admin resets it.
- **Forgotten super admin PIN/password:** reset with an **artisan command on the server** that resets the PIN/password of a given user.
- **PIN: exactly 4 digits**, stored **hashed exactly like a password** (nobody can read it, not even from the database).
- **Wrong-attempt lock:** after **5 wrong** PIN/password attempts, the account is locked for **3 minutes**. Attempts are counted **per account**. The counter resets to 0 after a successful login and when the lock ends.

### Added 2026-12-15 (T-006, decided with the user)

- **Which secret is checked:** an account has **exactly one** of `pin` / `password` set. The login checks the typed secret against the one that is set (the password if set, otherwise the PIN). Choosing a new method (T-024) or resetting (T-008, the reset command) sets the chosen one and clears the other. The login screen has **one** secret field, "PIN or password".
- **Fortify wiring:** Fortify keeps its login / logout routes and controller. Our own `LoginRequest` (extending Fortify's, bound in the container) validates, and `Fortify::authenticateUsing` calls `AuthenticationServiceContract`, which does the check, the lockout and the counter through `UserRepositoryContract` (architecture.md §6).
- **Only login and logout routes:** Fortify's route file is turned off (`Fortify::ignoreRoutes()`); `routes/auth.php` registers only `login` (GET / POST) and `logout` with Fortify's controller, names and middleware, so Fortify's password-confirmation routes don't exist either.
- **No per-minute throttle:** Fortify's `login` rate limiter (5 a minute per username + IP) is removed; the per-account lock above replaces it. Tries during a lock are refused and **not counted**. A disabled account is refused before its secret is checked, and nothing is counted.
- **Messages:** a wrong secret, a disabled account and an unknown username all get the same message, "بيانات الدخول غير صحيحة" ("These login details are not correct."), so they don't reveal which accounts exist or are disabled. A locked account gets "تم إيقاف الحساب مؤقتًا بسبب محاولات خاطئة. حاول مرة أخرى بعد :minutes دقائق." with the minutes left.
- **Sessions:** the session lifetime is set very long (10 years, `SESSION_LIFETIME=5256000`) so sessions don't expire; a middleware logs out users with the **super admin** or **studio owner** role after **30 minutes** without a request (PRD 03 D3-19). Every other role, including roles created later, never expires (PRD 03 D3-44).
- **Seeder (PRD 03 D3-29, D3-35):** the first super admin and the "عميل" account come from `.env`: `SUPER_ADMIN_NAME`, `SUPER_ADMIN_USERNAME`, `SUPER_ADMIN_PASSWORD`, `CLIENT_USERNAME`, `CLIENT_PIN`. They are listed **empty** in `.env.example`; the seeder stops with a clear error if one is missing. The "عميل" account's name is "عميل" (D3-21). The local test accounts are seeded only when `APP_ENV` is `local` or `testing`: `test` (studio owner, password) and, for the end-to-end tests, `test-staff` and `test-lock` (staff, PIN; the lockout test locks `test-lock`), **added 2026-12-17 (T-021):** `test-admin` (super admin, password) and `test-tablet` ("عميل", PIN) for the per-role landing and menu tests; CI's E2E job sets test values for the keys in its workflow.
- **Who may use a password:** only accounts with the **super admin** or **studio owner** role (D3-18, schema.md `users`); every other role, including roles created later, uses a PIN. Checked by role in `AuthenticationService`, like the 30-minute session rule.
- **Reset command:** `php artisan user:reset-login {username}`. Staff and "عميل" get a new PIN; owner and super admin choose PIN or password. The secret is typed hidden (a PIN is exactly 4 English digits), the other credential is cleared, the lock and the counter are reset, and an activity row is written with the method only, never the secret (TDR-011).

### Added 2026-12-21 (T-008, decided with the user)

- **A disabled account is logged out (PRD 03 D3-50):** a `LogOutDisabledAccounts` middleware, in the web group next to `ExpireIdleSessions`, logs out a user whose account is disabled on their next request (session invalidated, token regenerated) and sends them to the login page. This covers sessions that never expire (staff, "عميل", later roles).
- **Usernames created on the accounts screen:** English letters, digits, dot, underscore and dash (`^[a-z0-9._-]+$`), no spaces, at most 255 characters, saved in lowercase like the seeder does, and unique ignoring case. The name is required, at most 255 characters.
- **PIN and password on the accounts screen:** the same rules as the reset command: a PIN is exactly 4 English digits; a password follows `Password::defaults()` (at most 255 characters). Only the super admin and studio owner roles may get a password (above). Creating an account or resetting its login sets one of `pin` / `password` and clears the other, and a reset also removes any lock and the wrong-try count.

### Added 2026-12-23 (T-024, decided with the user)

- **Own account settings (PRD 03 D3-30, D3-33, D3-60):** a user changes their own name and username with the accounts screen's rules above (the username may stay their own). They set a new PIN or password with the same rules as the accounts screen (PIN exactly 4 English digits; password `Password::defaults()`, at most 255 characters), typed twice (`secret_confirmation`, which must be the `same` as `secret`). Only super admin and studio owner accounts may choose a password; a role created later with the "Change own login method" permission gets a PIN only. Saving sets the chosen secret, clears the other one and removes any lock, like a reset.
- **A typed PIN or password is taken exactly as typed and never kept (added 2026-12-25, T-024 review):** the `secret` and `secret_confirmation` fields (own account settings, creating an account, resetting a login) are not trimmed, because the login form's `password` is not trimmed either: a password that starts or ends with a space works at the next login. When a form is refused, they are not flashed to the session, so a PIN or password is never stored in plain text. Both are set in `bootstrap/app.php`.

## Open points

None.
