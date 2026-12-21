# TDR-015 — Code Quality

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-11: Husky pre-commit hook; updated 2026-12-13: Oxlint + Oxfmt, T-002; checks in CI, TDR-019, T-027; 2026-12-21: Larastan memory limit, T-016) |

## Decision

All tools at their latest compatible versions (TDR-001).

- **PHP formatting: Laravel Pint.**
- **PHP static analysis: Larastan at the strictest level** (PHPStan `max`).
- **TypeScript: Oxlint (linting) + Oxfmt (formatting)**, with **TypeScript in strict mode**. Both come with Laravel's React starter kit through **Vite+** (`vp check`) and are configured in `vite.config.ts`. Changed from ESLint + Prettier on 2026-12-13 (T-002, decided with Zyad): the starter kit no longer ships ESLint or Prettier, Oxlint covers the same rules, and Oxfmt formats like Prettier, so adding them would mean two overlapping tool sets.
- **Pre-commit hook with Husky** (added 2026-12-11): before every commit, **Husky** runs a Git pre-commit hook that checks the files being committed:
  - **PHP** (`.php`): **Pint**.
  - **TypeScript / React** (`.ts`, `.tsx`): **Oxlint** and **Oxfmt**.
  - It runs on the **staged files only** (through **lint-staged**, the usual companion of Husky), so commits stay fast.
  - **Added (2026-12-16, T-018):** Oxlint and Oxfmt run with `--no-error-on-unmatched-pattern`, so a commit whose only staged `.ts` file is one they ignore (the generated `resources/js/types/generated.d.ts`) is not refused; every other staged file is still checked.
  - If any check fails, the commit is stopped.

## Consequences

- **Larastan memory (added 2026-12-21, T-016, decided with the user):** `composer types:check` runs `phpstan analyse --memory-limit=1G`, because its parallel workers outgrew PHP's default 128 MB limit (Herd's php.ini). The level and rules are unchanged.
- Larastan at `max` needs precise types everywhere (return types, generics on collections and relations, typed array shapes). Third-party code that isn't fully typed may need a small, documented baseline.
- Pint, Oxlint and Oxfmt run automatically on every commit (Husky). Larastan, the TypeScript type-check and the tests are not in the hook; they run with the full check command before every release (TDR-014, tasks T-002). **Changed (2026-12-13):** they also run on every pull request and push to `main` in CI, as the `Backend lint`, `Frontend lint` and `Tests` jobs, which must pass before merging (TDR-019, T-027).
- Husky installs its hook when `npm install` runs, so every machine that clones the repo gets it.
- For that, the project's own `prepare` script must run, so the starter kit's `.npmrc` setting `ignore-scripts=true` was removed (T-002, 2026-12-13). Dependencies' install scripts stay blocked: the npm that ships with the latest Node LTS blocks them by default unless they are approved in `allowScripts` in `package.json` (`npm install-scripts approve <pkg>`). `fsevents` is explicitly denied there.
