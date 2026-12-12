# TDR-009 — Authentication

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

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

## Open points

None.
