# TDR-015 — Code Quality

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-11: Husky pre-commit hook) |

## Decision

All tools at their latest compatible versions (TDR-001).

- **PHP formatting: Laravel Pint.**
- **PHP static analysis: Larastan at the strictest level** (PHPStan `max`).
- **TypeScript: ESLint + Prettier**, with **TypeScript in strict mode**.
- **Pre-commit hook with Husky** (added 2026-12-11): before every commit, **Husky** runs a Git pre-commit hook that checks the files being committed:
  - **PHP** (`.php`): **Pint**.
  - **TypeScript / React** (`.ts`, `.tsx`): **ESLint** and **Prettier**.
  - It runs on the **staged files only** (through **lint-staged**, the usual companion of Husky), so commits stay fast.
  - If any check fails, the commit is stopped.

## Consequences

- Larastan at `max` needs precise types everywhere (return types, generics on collections and relations, typed array shapes). Third-party code that isn't fully typed may need a small, documented baseline.
- Pint, ESLint and Prettier run automatically on every commit (Husky). Larastan, the TypeScript type-check and the tests are not in the hook; they run with the full check command before every release (TDR-014, tasks T-002).
- Husky installs its hook when `npm install` runs, so every machine that clones the repo gets it.
