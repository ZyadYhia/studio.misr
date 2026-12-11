# Tasks

Build tasks for the project, numbered `T-001`, `T-002`, … in the order they should be done.
Tasks are **spec-driven**. Every task follows, and never contradicts:

1. the PRDs (`docs/prd/`) — business rules,
2. the TDRs (`docs/tdr/`) — technical decisions,
3. the engineering docs (`docs/engineering/`): `architecture.md`, `schema.md`, `design-system.md`.

A task never introduces a feature, screen, table, column, package or rule that isn't in those documents. If something is missing or unclear, it is asked and recorded in the right document **before** it is built. Each task lists its **References**; reviewing a task means checking it against every one of them.

## Index

| # | Task | Depends on | Status |
|---|---|---|---|
| [T-001](T-001-project-setup.md) | Create the project and base configuration | — | To do |
| [T-002](T-002-quality-and-testing-tooling.md) | Code quality and testing tooling | T-001 | To do |
| [T-003](T-003-database-schema.md) | Database schema: migrations, models, factories | T-001 | To do |
| [T-004](T-004-architecture-skeleton.md) | Architecture skeleton: service / repository layers, DTOs, permissions, activity log | T-002, T-003 | To do |
| [T-005](T-005-ui-foundation.md) | UI foundation: design tokens, fonts, RTL/LTR, light/dark, translations | T-001 | To do |
| [T-006](T-006-authentication.md) | Authentication: PIN / password login, sessions per role, lockout | T-004, T-005 | To do |
| [T-007](T-007-realtime-foundation.md) | Real-time foundation: Reverb + Echo, private channels, safe broadcasting | T-004, T-006 | To do |
| [T-008](T-008-accounts-management.md) | Accounts management: create / disable accounts, reset PINs | T-006, T-007 | To do |
| [T-009](T-009-settings-photo-number-prefixes.md) | Settings: photo number prefixes, one default | T-004, T-007 | To do |
| [T-010](T-010-customer-entry-form.md) | Customer entry form (tablet and staff PC) | T-005, T-006, T-007, T-009 | To do |
| [T-011](T-011-waiting-list-add-photo-numbers.md) | "Waiting for photo number" list and adding photo numbers | T-007, T-009, T-010 | To do |
| [T-012](T-012-ready-for-printing-and-print-status.md) | "Ready for printing" list and print status | T-011 | To do — 1 open question |
| [T-013](T-013-search-and-copy.md) | Search and copy | T-011, T-012 | To do |
| [T-014](T-014-editing-entries.md) | Editing entries and correcting photo numbers | T-011, T-012, T-013 | To do — 2 open questions |
| [T-015](T-015-owner-printing-report.md) | Owner printing report | T-012 | To do |
| [T-016](T-016-activity-history.md) | Activity history screen (owner, super admin) | T-004, T-006, T-007 | To do — 3 open questions |
| [T-017](T-017-roles-and-permissions-management.md) | Roles and permissions management (super admin) | T-004, T-006, T-007, T-008 | To do — 4 open questions |
| [T-018](T-018-backups-and-failed-backup-notice.md) | Daily backups to Google Drive and failed-backup notice | T-003, T-004, T-005, T-007 | To do — 3 open questions |
| [T-019](T-019-studio-host-setup.md) | Studio host setup: Sail, Nginx + mkcert, Reverb, scheduler, LAN | T-001, T-006, T-007, T-018 | To do |
| [T-020](T-020-deployment-and-maintenance-message.md) | Updates on the studio host and the maintenance message | T-018, T-019 | To do — 2 open questions |
| [T-021](T-021-navigation-and-home-page.md) | App navigation and home page per role | T-005, T-006 | To do — 2 open questions |
| [T-022](T-022-studio-logo.md) | Studio logo and final brand red | T-005, T-006, T-021 | Blocked — waiting on the logo file |
| [T-023](T-023-certificate-renewal.md) | Local HTTPS certificate renewal | T-019 | To do — 2 open questions |

Statuses: **To do** · **In progress** · **Done** · **Blocked** (waiting on something outside the code). A task with open questions can't start until they are answered and recorded in the specs.

## Definition of Done (every task)

A task is done only when all of these are true:

1. Every item in its **Acceptance criteria** is met.
2. The code follows `docs/engineering/architecture.md` (layers, SOLID, no CRUD in controllers, validation and authorization in Form Requests, models never leave the service layer).
3. **Pint** passes, **Larastan** passes at `max`, **ESLint** and **Prettier** pass, **TypeScript** compiles in strict mode (TDR-015) — once T-002 is done. Every commit goes through the **Husky pre-commit hook** (never skipped with `--no-verify`).
4. Tests written for the task pass: **Pest** (backend), **Vitest + React Testing Library** (components), **Playwright** (end-to-end flows) where the task has a user flow (TDR-014).
5. No fixed version numbers are introduced; every package is installed at its latest compatible version (TDR-001).
6. Any new decision taken during the task is recorded in the PRD / TDR / engineering doc it belongs to.
7. Nothing was built that isn't in the specs (no extra screens, tables, columns, packages or rules).

## Task template

```
# T-XXX — Title

| | |
|---|---|
| Status | To do / In progress / Done |
| Depends on | T-YYY |
| References | PRD / TDR / engineering sections |

## Goal
One or two sentences: what exists when this task is done.

## Scope
In: …
Out (later tasks): …

## Steps
1. …

## Open questions (answer before starting)
1. … (only if the specs don't cover something)

## Acceptance criteria
- [ ] …
```
