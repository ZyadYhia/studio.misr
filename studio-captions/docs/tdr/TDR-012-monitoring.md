# TDR-012 — Debugging and Monitoring Tools

| | |
|---|---|
| Status | Accepted (deferred) |
| Date | 2026-12-09 |

## Context

PRD 03 D3-12: debugging and monitoring tools and system metrics are visible to the super admin only.

## Decision

- **Laravel Telescope is not installed for now**, neither on the studio host nor as part of the first version.
- Telescope (or a similar tool) is recorded as a **possible future feature**, visible to the super admin only when added.

## Notes for when it is added

- Telescope records every request, query and job, so its data grows fast. Keep it in a separate SQLite file from the main database and prune it automatically (e.g. keep the last 48 hours), so it doesn't slow the app or bloat backups (TDR-016).
- Access restricted to the super admin (PRD 03 D3-12).
