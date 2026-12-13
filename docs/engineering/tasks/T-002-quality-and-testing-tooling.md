# T-002 — Code Quality and Testing Tooling

| | |
|---|---|
| Status | Done |
| Type | Feature — foundation |
| Depends on | T-001 |
| Related | — |
| References | TDR-014, TDR-015 (incl. Husky pre-commit), TDR-001; architecture.md §2 (Code quality, Testing) |

## WHAT — the problem

The quality and test tools decided in TDR-014 and TDR-015 (Pint, Larastan at `max`, Oxlint + Oxfmt, strict TypeScript, Pest, Vitest + React Testing Library, Playwright, Husky pre-commit hook) are not installed or configured, so the Definition of Done (tasks/README.md, point 3 and 4) can't be checked.

## WHY — why it matters, and why now

Every later task must pass these checks to be done. Installing them before feature code means no task starts with code that already fails the rules (TDR-015; tasks/README.md Definition of Done).

It comes now in the build order because T-004 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Every quality and test tool decided in the TDRs is installed, configured and runnable with one command each, so every later task can meet the Definition of Done.

### Scope

In:
- Pint, Larastan (max), Oxlint + Oxfmt, strict TypeScript, Pest, Vitest + React Testing Library, Playwright.
- `composer` / `npm` scripts to run them.

Out:
- Tests for features (written inside each feature task).
- CI pipeline (not decided).

### Data changes

None.

### Steps

1. **Pint** (PHP formatting): keep Laravel's preset; add a `composer` script.
2. **Larastan** at level **`max`** (TDR-015): install, configure paths (`app/`, `database/`, `routes/`, `tests/` as needed); if third-party code forces errors, keep a **small, documented baseline** only for those. Add a `composer` script for it.
3. **TypeScript strict mode**: confirm `"strict": true` in `tsconfig.json` (and that no strict flags are turned off).
4. **Oxlint + Oxfmt** for TypeScript/React (TDR-015, changed 2026-12-13): keep the starter kit's Vite+ setup; scripts `npm run lint`, `npm run format`, `npm run types` (type-check).
5. **Pest** (already chosen in T-001): confirm it runs with a SQLite test database.
6. **Vitest + React Testing Library**: install and configure for `resources/js/`; add one smoke test for an existing component; script `npm run test`.
7. **Playwright**: install and configure against the local Herd HTTPS site; add one smoke test that opens the login page; script `npm run test:e2e`. Browser context must allow clipboard access (needed later for copy buttons, TDR-014).
7b. **Husky pre-commit hook** (TDR-015): install **Husky** and **lint-staged**; on commit, run **Pint** on staged `.php` files and **Oxlint + Oxfmt** on staged `.ts` / `.tsx` files; a failure stops the commit. The hook is installed automatically by `npm install`.
8. Add one combined script that runs everything in order: Pint → Larastan → Oxlint → Oxfmt check → TypeScript → Pest → Vitest.
9. Document the commands in the project `README.md` "Local development" section.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

**Decided while building (2026-12-13):** the starter kit ships Oxlint + Oxfmt (through Vite+) instead of ESLint + Prettier, so TDR-015 was changed to Oxlint + Oxfmt (decided with Zyad).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Pint, Larastan (`max`), Oxlint, Oxfmt and the TypeScript check all pass on the fresh project.
- [x] Pest, Vitest and Playwright each have at least one passing smoke test.
- [x] One command runs the full check sequence and fails if any step fails.
- [x] Any Larastan baseline entries are listed with the reason they exist.
- [x] Committing a badly formatted `.php`, `.ts` or `.tsx` file is blocked by the Husky pre-commit hook; fixed files commit normally.
- [x] Commands are documented in the README.
