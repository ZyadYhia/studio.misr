# T-002 — Code Quality and Testing Tooling

| | |
|---|---|
| Status | To do |
| Depends on | T-001 |
| References | TDR-014, TDR-015 (incl. Husky pre-commit), TDR-001 |

## Goal

Every quality and test tool decided in the TDRs is installed, configured and runnable with one command each, so every later task can meet the Definition of Done.

## Scope

In:
- Pint, Larastan (max), ESLint + Prettier, strict TypeScript, Pest, Vitest + React Testing Library, Playwright.
- `composer` / `npm` scripts to run them.

Out:
- Tests for features (written inside each feature task).
- CI pipeline (not decided).

## Steps

1. **Pint** (PHP formatting): keep Laravel's preset; add a `composer` script (e.g. `composer lint`).
2. **Larastan** at level **`max`** (TDR-015): install, configure paths (`app/`, `database/`, `routes/`, `tests/` as needed); if third-party code forces errors, keep a **small, documented baseline** only for those. Add a script (e.g. `composer analyse`).
3. **TypeScript strict mode**: confirm `"strict": true` in `tsconfig.json` (and that no strict flags are turned off).
4. **ESLint + Prettier** for TypeScript/React: keep the starter kit's setup if it already has them, otherwise add them; scripts `npm run lint`, `npm run format`, `npm run types` (type-check).
5. **Pest** (already chosen in T-001): confirm it runs with a SQLite test database.
6. **Vitest + React Testing Library**: install and configure for `resources/js/`; add one smoke test for an existing component; script `npm run test`.
7. **Playwright**: install and configure against the local Herd HTTPS site; add one smoke test that opens the login page; script `npm run test:e2e`. Browser context must allow clipboard access (needed later for copy buttons, TDR-014).
7b. **Husky pre-commit hook** (TDR-015): install **Husky** and **lint-staged**; on commit, run **Pint** on staged `.php` files and **ESLint + Prettier** on staged `.ts` / `.tsx` files; a failure stops the commit. The hook is installed automatically by `npm install`.
8. Add one combined script that runs everything in order (e.g. `composer check` or `npm run check`): Pint → Larastan → ESLint → Prettier check → TypeScript → Pest → Vitest.
9. Document the commands in the project `README.md` "Local development" section.

## Acceptance criteria

- [ ] Pint, Larastan (`max`), ESLint, Prettier and the TypeScript check all pass on the fresh project.
- [ ] Pest, Vitest and Playwright each have at least one passing smoke test.
- [ ] One command runs the full check sequence and fails if any step fails.
- [ ] Any Larastan baseline entries are listed with the reason they exist.
- [ ] Committing a badly formatted `.php`, `.ts` or `.tsx` file is blocked by the Husky pre-commit hook; fixed files commit normally.
- [ ] Commands are documented in the README.
