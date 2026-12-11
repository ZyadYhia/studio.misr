# TDR-011 — Activity / Audit Log

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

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
- **Retention: keep everything for now.** No pruning of old log rows. To revisit if the log grows too large.

## Consequences

- The log table grows without limit; with SQLite (TDR-006) this is fine for a single studio for a long time, but backups (TDR-016) grow with it.
- Logging is done explicitly by a dedicated `ActivityLogService`, not by automatic model events; every service calls it after each operation, inside the same transaction. Log in / log out and failed backups call it from event listeners (see `docs/engineering/architecture.md`).
