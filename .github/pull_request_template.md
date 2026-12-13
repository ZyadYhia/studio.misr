## Task and summary

<!-- Link the task, then say in a few lines what this PR changes. -->

Task: [T-XXX](docs/engineering/tasks/T-XXX-short-title.md)

## Specs updated

<!-- The PRD, TDR and engineering documents changed (docs/prd, docs/tdr, docs/engineering), with the decision IDs added, changed or removed. Write "None" if no spec changed. -->

## Checks and Definition of Done

<!-- Tick each box only when it is true. The Definition of Done is in docs/engineering/tasks/README.md. -->

- [ ] `composer check` passes
- [ ] `npm run build` passes
- [ ] `npm run test:e2e` passes
- [ ] 1. Every item in its **Acceptance criteria** is met.
- [ ] 2. The code follows `docs/engineering/architecture.md` (layers, SOLID, no CRUD in controllers, validation and authorization in Form Requests, models never leave the service layer).
- [ ] 3. **Pint** passes, **Larastan** passes at `max`, **Oxlint** and **Oxfmt** pass, **TypeScript** compiles in strict mode (TDR-015) — once T-002 is done. Every commit goes through the **Husky pre-commit hook** (never skipped with `--no-verify`).
- [ ] 4. Tests written for the task pass: **Pest** (backend), **Vitest + React Testing Library** (components), **Playwright** (end-to-end flows) where the task has a user flow (TDR-014).
- [ ] 5. No fixed version numbers are introduced; every package is installed at its latest compatible version (TDR-001).
- [ ] 6. Any new decision taken during the task is recorded in the PRD / TDR / engineering doc it belongs to.
- [ ] 7. Nothing was built that isn't in the specs (no extra screens, tables, columns, packages or rules).

## Screenshots

<!-- For PRs that change a screen: before / after. Write "None" otherwise. -->
