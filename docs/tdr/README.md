# Technical Decision Records (TDRs)

Strict technical decisions for the project, all agreed with Zyad. Nothing is assumed.

Statuses: **Accepted** · **Accepted (deferred)** = decided not to do it now · **decided on site** = items that can only be settled at the studio.

Business rules live in `docs/prd/`.

## Index

| # | Topic | Status |
|---|---|---|
| [TDR-001](TDR-001-version-policy.md) | Version policy: always latest compatible, Laravel leads | Accepted |
| [TDR-002](TDR-002-backend.md) | Backend: Laravel + PHP versions | Accepted |
| [TDR-003](TDR-003-frontend.md) | Frontend: React, Inertia, TypeScript only, Vite, Node LTS | Accepted |
| [TDR-004](TDR-004-ui.md) | UI: Tailwind CSS + shadcn/ui, Noto Sans Arabic, RTL/LTR by language | Accepted |
| [TDR-005](TDR-005-repository.md) | Monorepo from Laravel's React starter kit | Accepted |
| [TDR-006](TDR-006-database.md) | Database: SQLite, integer IDs, photo numbers table, WAL | Accepted |
| [TDR-007](TDR-007-host-runtime.md) | Host runtime: Windows + WSL2 + Docker Desktop + Laravel Sail | Accepted, some items decided on site |
| [TDR-008](TDR-008-network.md) | Network: HTTPS (mkcert + Nginx container), `studio.lan`, static IP | Accepted, router name support decided on site |
| [TDR-009](TDR-009-authentication.md) | Authentication: Fortify login/logout only, 4-digit PIN, resets, 5 tries → 3-min lock | Accepted |
| [TDR-010](TDR-010-authorization.md) | Authorization: spatie/laravel-permission, super admin bypass; role-name exceptions for "عميل" and the landing page | Accepted |
| [TDR-011](TDR-011-activity-log.md) | Activity log: spatie/laravel-activitylog, keep forever | Accepted |
| [TDR-012](TDR-012-monitoring.md) | Monitoring: no Telescope for now, possible future feature | Accepted (deferred) |
| [TDR-013](TDR-013-localization.md) | Localization: i18next, Laravel PHP lang files (Laravel syntax) compiled at build time | Accepted |
| [TDR-014](TDR-014-testing.md) | Testing: Pest, Vitest + RTL, Playwright E2E | Accepted |
| [TDR-015](TDR-015-code-quality.md) | Code quality: Pint, Larastan max, Oxlint + Oxfmt, strict TS, Husky pre-commit | Accepted |
| [TDR-016](TDR-016-backups.md) | Backups: daily to owner's Google Drive (spatie/laravel-backup), keep 30 days | Accepted |
| [TDR-017](TDR-017-deployment.md) | Deployment: git pull (private GitHub), backup first, maintenance message | Accepted |
| [TDR-018](TDR-018-realtime.md) | Real-time: Reverb + Echo, whole system live, private channels, no queue | Accepted |
| [TDR-019](TDR-019-continuous-integration.md) | CI: GitHub Actions `CI` workflow with Backend lint, Frontend lint, Tests and E2E jobs on every PR, required to merge; PR description template | Accepted |

## Reference snapshot (checked 2026-12-09) — not decisions

The rule is TDR-001: always the latest compatible version. This table only records what was current on the day it was checked.

| Technology | Latest stable found | Note |
|---|---|---|
| Laravel | 13.x (released 2026-03-17) | Supports PHP 8.3–8.5 per its docs. Bug fixes until Q3 2027, security until 2028-03-17 |
| PHP | 8.6 (released 2026-11-19), 8.5 (2025-11-20) | Laravel 13 docs list up to 8.5 only |
| Inertia.js | 3.x (released 2026-03-26) | Requires React 19+, Laravel 11+, PHP 8.2+ |
| React | 19.3 (2026-09-09) | |
| Node.js | 26 "Lithium" (LTS), 24 (LTS), 27 (alpha) | Production should use LTS only |
| Tailwind CSS | 4.3.5 (2026-11-06) | 3.4 still supported until 2027-02-28 |
| shadcn/ui | CLI `shadcn@latest` | Built-in RTL support for Vite projects |
| react-i18next | 18.x | |

Sources: laravel.com/docs/13.x/releases, laravel.com/docs/13.x/starter-kits, php.net/supported-versions.php, laravel.com/inertia/docs/upgrade-guide, react.dev/blog, nodejs.org/en/about/releases

## Template

```
# TDR-XXX — Title

| | |
|---|---|
| Status | Accepted / Accepted (deferred) / Superseded by TDR-YYY |
| Date | YYYY-MM-DD |

## Context
Why this decision is needed (link PRD decisions where relevant).

## Decision
What we will do, naming tools and packages (versions follow TDR-001, never fixed numbers).

## Alternatives considered
Option — why not chosen.

## Consequences
What this makes easy, what it makes harder, follow-ups.
```
