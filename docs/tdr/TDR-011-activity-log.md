# TDR-011 — Activity / Audit Log

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-15: own display preferences not logged, T-005; login actions, T-006; 2026-12-21: account actions, T-008; prefix actions, T-009; action groups on the history screen, T-016; role actions, T-017; 2026-12-23: own account actions, T-024; 2026-12-28: print status actions, T-025; 2026-12-29: edit actions, T-014) |

## Context

The history records every action (entry created, photo number added/corrected, printed / not printed, edits, log in/out, accounts created/disabled, settings changed) with as much metadata as possible. Only the studio owner and super admin can view it (PRD 03 D3-23, D3-24; PRD 02 D2-36).

## Decision

- **Package: `spatie/laravel-activitylog`**, latest compatible version (TDR-001).
- **Each log row records:**
  - who did it (user) and their role,
  - when,
  - which account / device,
  - IP address,
  - browser / user agent,
  - old and new values (for changes).
- **Not logged (added 2026-12-15, T-005, decided with the user):** a user changing their **own light/dark theme or language** is a personal display preference, not a business action (PRD 03 D3-24), so it writes no activity row. This also keeps the tablet's theme toggle out of the history.
- **Login actions (added 2026-12-15, T-006, decided with the user):** `auth.logged_in`, `auth.logged_out`, `auth.login_failed`, `auth.locked`, and `auth.login_reset` for the server reset command. A failed try on an **unknown username** is logged with no user and the typed username. The PIN or password is never written to the log.
- **Backup actions (added 2026-12-16, T-018, decided with the user):** `backup.failed` when the backup copy itself could not be made, and `backup.upload_failed` when the local copy was made but uploading it to Google Drive failed (TDR-016). They have no user; the error is in the new values.
- **Account actions (added 2026-12-21, T-008, decided with the user):** `account.created` (new values: name, username, role, login method), `account.disabled`, `account.enabled`, and a login reset from the accounts screen writes the same `auth.login_reset` as the server reset command (the method only). The subject is the account changed; the PIN or password is never written to the log.
- **Prefix actions (added 2026-12-21, T-009, decided with the user):** `photo_number_prefix.created`, `photo_number_prefix.updated` (old and new value), `photo_number_prefix.deleted` (the value removed, and whether it was the default) and `photo_number_prefix.default_set` (the new default and the previous one, if any). These are the "settings changed" rows of PRD 03 D3-24. The first prefix created by the seeder (PRD 02 D2-48) is not a user action and writes no row.
- **Role actions (added 2026-12-21, T-017, decided with the user):** `role.created` (new values: name, permissions), `role.permissions_changed` (old and new permission lists), `role.renamed` (old and new name), `role.deleted` (the name and permissions removed), with the role as the subject; and `account.role_changed` (old and new role) with the account as the subject. The four `role.*` actions are in the 13th group «الأدوار والصلاحيات» / "Roles & permissions"; `account.role_changed` is in «الحسابات» (PRD 03 D3-51).
- **Own account actions (added 2026-12-23, T-024, decided with the user):** `account.profile_updated` «تعديل بيانات الحساب» / "Account details changed" (old and new values of only the name and / or username that changed; no row when nothing changed) and `account.login_changed` «تغيير طريقة الدخول» / "Login method changed" (old and new method, written on every save, also when only the PIN or password changes). The subject is the user's own account; the PIN or password is never written. Both are in the «الحسابات» / "Accounts" group (PRD 03 D3-51).
- **Print status actions (added 2026-12-28, T-025, decided with the user):** `entry.printed` in the «تمت الطباعة» / "Marked printed" group and `entry.set_not_printed` in the «رجوع لـ «لم تُطبع»» / "Set back to not printed" group, with the entry as the subject. The values are `print_status` (old and new) and `photo_numbers` (new side only: the full numbers of the photos changed), shown as PRD 03 D3-53 says. One row per entry and direction: a save that marks photos and sets others back writes one of each (T-025 step 16).
- **Edit actions (added 2026-12-29, T-014):** `entry.edited` in the «تعديل بيانات» / "Entry edited" group, with the old and new values of only the fields that changed (name, mobile, extra info 1 and 2, number of photos), and `photo_number.corrected` in the «تصحيح رقم صورة» / "Photo number corrected" group, one row per number, with the old and new `full_number`. The subject is the entry. A number added and a print status changed from the edit screen write the same rows as on the other screens.
- **Action groups (added 2026-12-21, T-016, decided with the user):** the history screen filters by the 12 action groups of PRD 03 D3-51. Every new action key gets a translation in `lang/ar/activity.php` and `lang/en/activity.php` and is put in its group (`App\Enums\ActivityGroup`) by the task that records it.
- **Retention: keep everything for now.** No pruning of old log rows. To revisit if the log grows too large.

## Consequences

- The log table grows without limit; with SQLite (TDR-006) this is fine for a single studio for a long time, but backups (TDR-016) grow with it.
- Logging is done explicitly by a dedicated `ActivityLogService`, not by automatic model events; every service calls it after each operation, inside the same transaction. Log in / log out and failed backups call it from event listeners (see `docs/engineering/architecture.md`).
