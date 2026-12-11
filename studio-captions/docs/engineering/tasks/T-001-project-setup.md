# T-001 — Create the Project and Base Configuration

| | |
|---|---|
| Status | To do |
| Depends on | — |
| References | TDR-001, TDR-002, TDR-003, TDR-005, TDR-006, TDR-017; architecture.md §5, §8 |

## Goal

A new Laravel project, created from Laravel's official React starter kit, running locally on Laravel Herd with SQLite, in a private GitHub repository, with the base configuration every later task relies on.

## Scope

In:
- Project creation, repository, base `.env` / config, SQLite settings, time zone settings.

Out (later tasks):
- Quality and test tooling (T-002), tables beyond the starter kit's (T-003), architecture folders (T-004), UI tokens / translations (T-005), PIN login (T-006), studio host setup with Sail / Nginx / Reverb (T-019).

## Steps

1. Check the latest Laravel version and the newest PHP version it officially supports (TDR-001 rule 3). Set that PHP version in **Laravel Herd** on the development PC.
2. Create the project with the Laravel installer, choosing the **React starter kit** (Inertia + React + TypeScript + Tailwind + shadcn/ui + Vite), **Pest** as the test framework, and **SQLite** as the database. Do **not** choose the WorkOS variant (TDR-005).
3. Use the latest **Node LTS** for `npm install` / `npm run build` (TDR-003).
4. Create a **private repository on Zyad's personal GitHub account** and push the initial commit (TDR-017).
5. Confirm `.gitignore` excludes the SQLite database file(s) in `database/` (TDR-006), `.env`, `vendor/`, `node_modules/`, build output.
6. SQLite configuration (TDR-006): enable **foreign keys**, **WAL** journal mode, and a **busy timeout** for the SQLite connection.
7. Time configuration (architecture.md §5):
   - Laravel's app time zone stays **`UTC`** (all stored timestamps in UTC).
   - Add a single configuration value for the **display time zone `Africa/Cairo`**, used later for everything shown and calculated per day.
8. Set the default app locale to **`ar`** and the fallback locale to **`ar`**, with `en` as the other supported locale (PRD 00 D21).
9. Session driver: **`database`** (architecture.md §5).
10. Run the starter kit's own tests and the dev server to confirm everything works.

## Acceptance criteria

- [ ] Project runs locally on Herd over HTTPS (Herd's local site) with the React starter kit pages working.
- [ ] Laravel, PHP, Node and every package are at their latest compatible versions on the day of setup; exact versions are recorded in `composer.lock` and `package-lock.json`.
- [ ] Private GitHub repo exists with the initial commit; the SQLite file is not committed.
- [ ] SQLite connection has foreign keys on, WAL mode, and a busy timeout (verified with a quick query / test).
- [ ] `config('app.timezone')` is `UTC`; the display time zone config returns `Africa/Cairo`.
- [ ] Default and fallback locale are `ar`.
- [ ] Session driver is `database` and the sessions table exists.
- [ ] The starter kit's tests pass.
