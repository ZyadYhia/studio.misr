# TDR-017 — Deployment and Updates on the Studio Host

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Decision

- **Updates are installed with `git pull`** on the host, inside the Sail/Docker setup (TDR-007).
- **Automatic backup before every update** (TDR-016 tooling), so the update can be rolled back.
- **Repository:** a **private repo on Zyad's personal GitHub account**. The host pulls with a **read-only deploy key**.
- **Who updates:** Zyad, either on site or remotely through a **remote desktop app** on the host.
- **Maintenance message during every update**, in Arabic, shown even when updating outside working hours.

## Update steps (in order)

1. Take a backup (automatic).
2. Put the app in maintenance mode (shows the maintenance message).
3. `git pull`.
4. Install PHP dependencies (production, no dev packages).
5. Install frontend dependencies and build (this also converts the Laravel translations for i18next, TDR-013, and regenerates TypeScript types from the DTOs, see `docs/engineering/architecture.md`).
6. Run database migrations.
7. Rebuild Laravel caches (config, routes, views).
8. Leave maintenance mode.

If any step fails: stay in maintenance mode, restore from the backup taken in step 1, and return to the previous commit.

## Consequences

- The host needs internet at update time to reach the repo.
- The remote desktop app gives full control of the host: protect it with a strong password, and allow unattended access only if needed.
- The build runs on the host (Node LTS inside the Sail setup, TDR-003), so the host needs enough resources during updates.
- Before an update reaches the studio, the Playwright suite runs against a Sail setup (TDR-014).

## Open points

None.
