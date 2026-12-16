# Studio Captions

On-premise web app for a single photo studio: customers' Arabic caption text, found by photo number and copied into Photoshop. The full specs (PRDs, TDRs, architecture, build tasks) are in [`docs/`](docs/README.md).

## Local development

### Requirements

- **PHP** at the newest version the current Laravel release supports, set in **Laravel Herd** (TDR-001).
- **Node.js** latest LTS, with the npm it ships (TDR-003).
- **Composer**.

### First setup

```bash
composer setup
```

This installs PHP and npm packages, creates `.env`, generates the app key, runs the migrations and builds the frontend. `npm install` also installs the **Husky** pre-commit hook.

The app runs on Herd at `https://studio-misr.test` (`herd link studio-misr && herd secure studio-misr`).

Live updates (TDR-018) need **Reverb**. Run `php artisan reverb:install` once to fill in the `REVERB_*` keys in `.env`, then keep `php artisan reverb:start` running next to the app while you work: it serves `wss://studio-misr.test:8080` with Herd's certificate. Without it the app works, but screens don't update live.

For end-to-end tests, install Playwright's browser once:

```bash
npx playwright install chromium
```

### Accounts for development and the end-to-end tests

`composer setup` doesn't seed the database. Fill the first-account keys in `.env` (`SUPER_ADMIN_NAME`, `SUPER_ADMIN_USERNAME`, `SUPER_ADMIN_PASSWORD`, `CLIENT_USERNAME`, `CLIENT_PIN`; the seeder stops if one is missing), then run:

```bash
php artisan db:seed
```

It creates the roles and permissions, the first super admin and "عميل" accounts, and, in `local` / `testing` only, the test accounts Playwright logs in with (TDR-009):

| Username      | Role         | Login                            |
| ------------- | ------------ | -------------------------------- |
| `test`        | studio owner | password                         |
| `test-admin`  | super admin  | password                         |
| `test-staff`  | staff        | PIN                              |
| `test-lock`   | staff        | PIN (locked by the lockout test) |
| `test-tablet` | "عميل"       | PIN                              |

The test password and PIN are in `database/seeders/DatabaseSeeder.php`. After login each account lands on its own page (PRD 03 D3-41); `/` always leads there.

### Day to day

| Command                  | What it does                                                                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `composer dev`           | Runs the app's dev processes (Vite, queue, logs).                                                                                              |
| `composer check`         | **Full check**, in order: Pint → Larastan → Oxlint → Oxfmt → TypeScript → Pest → Vitest. Stops at the first failure. Run it before every push. |
| `composer lint`          | Fixes PHP formatting with Pint.                                                                                                                |
| `composer lint:check`    | Checks PHP formatting with Pint.                                                                                                               |
| `composer types:check`   | Larastan (PHPStan level `max`) on `app/`, `config/`, `database/`, `routes/`, `tests/`.                                                         |
| `php artisan test`       | Pest tests (SQLite in memory).                                                                                                                 |
| `npm run lint`           | Oxlint on TypeScript / React.                                                                                                                  |
| `npm run format`         | Formats TypeScript / React with Oxfmt.                                                                                                         |
| `npm run format:check`   | Checks TypeScript / React formatting.                                                                                                          |
| `npm run types:generate` | Regenerates TypeScript types from output DTOs and enums (`resources/js/types/generated.d.ts`). The build runs it.                              |
| `npm run types`          | TypeScript type-check (strict mode).                                                                                                           |
| `npm run test`           | Vitest + React Testing Library component tests (`resources/js/**/*.test.tsx`).                                                                 |
| `npm run test:e2e`       | Playwright end-to-end tests (`tests/e2e/`) against `https://studio-misr.test`. Set `E2E_BASE_URL` to test another setup, e.g. Sail.            |

### Pre-commit hook

Every commit runs **lint-staged** through Husky on the staged files only (TDR-015):

- `.php`: Pint (check mode).
- `.ts` / `.tsx`: Oxlint and Oxfmt (check mode).

A failure stops the commit. Fix the file (`composer lint`, `npm run format`) and commit again. Never skip the hook with `--no-verify`.

### CI

Every pull request and every push to `main` runs the **`CI`** workflow (`.github/workflows/ci.yml`, TDR-019). Its four jobs run in parallel and show as separate checks on the PR:

| Check           | Runs                                                                                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Backend lint`  | Pint (`composer lint:check`) and Larastan (`composer types:check`).                                                                                            |
| `Frontend lint` | Oxlint (`npm run lint`), Oxfmt (`npm run format:check`) and TypeScript (`npm run types`).                                                                      |
| `Tests`         | Pest (`php artisan test`) and Vitest (`npm run test`).                                                                                                         |
| `E2E`           | Production build, then Playwright (`npm run test:e2e`) against `php artisan serve` on `http://localhost:8000`. On failure, the report and traces are uploaded. |

**Branch protection:** `main` requires all four checks (`Backend lint`, `Frontend lint`, `Tests`, `E2E`) to pass before a PR can be merged. The repository admin sets this in GitHub → Settings → Branches (rule for `main`, "Require status checks to pass").

### Larastan baseline

There is no baseline file. One third-party file is excluded from analysis (`phpstan.neon` → `excludePaths`):

- `database/migrations/*_create_permission_tables.php`: published as-is by spatie/laravel-permission. It reads the package's untyped `config('permission.*')` values, which Larastan `max` can't type. It is package code, kept unchanged so it stays in step with the package.

Every other file passes Larastan at `max`.
