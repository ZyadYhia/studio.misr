# T-027 — CI Checks on Pull Requests: Backend Lint, Frontend Lint, Tests, E2E

| | |
|---|---|
| Status | Done |
| Type | Feature — foundation |
| Depends on | T-002 |
| Related | T-002 (tools and scripts the jobs run), T-028 (PR description template), T-019 / T-020 (Playwright against Sail before a release) |
| References | TDR-019 (whole); TDR-014 (Playwright, secure context for the clipboard; CI consequence); TDR-015 (checks; CI consequence); TDR-001 (versions); architecture.md §2 (Code quality, Testing, CI); tasks/README.md Definition of Done |

## WHAT — the problem

CI runs one job, `composer ci:check`, in `.github/workflows/tests.yml` (lines 36–38). It covers backend and frontend linting, Pest and Vitest, but **not the Playwright end-to-end tests**, and a pull request shows it as a single check, so a failure doesn't show which area broke. Nothing stops a PR with failing checks from being merged into `main` (TDR-019 Context).

## WHY — why it matters, and why now

The Definition of Done requires every check and test to pass (tasks/README.md, points 3 and 4). Today the E2E tests run only on the developer's machine, so a broken user flow can reach `main` unnoticed. Separate, required checks make each PR prove the Definition of Done before merge (TDR-019).

It comes now because the user asked for it on 2026-12-13, before the feature tasks (T-005 onward) start adding Playwright flows. T-002 left the CI pipeline out of scope as "not decided"; TDR-019 now decides it.

## HOW — how we will solve it

### Scope

In:
- `.github/workflows/ci.yml` (workflow `CI`) with the jobs `Backend lint`, `Frontend lint`, `Tests`, `E2E`, replacing `.github/workflows/tests.yml`.
- E2E against `php artisan serve` on `http://localhost:8000`, with the Playwright report and traces uploaded on failure.
- Removing the `composer ci:check` script.
- Documenting the required checks for branch protection on `main`.

Out:
- The PR description template (T-028).
- Playwright against the Sail setup before a release (T-019, T-020).
- New E2E tests for features (each feature task).

### Data changes

None.

### Steps

1. **Workflow file** (TDR-019): rename `.github/workflows/tests.yml` to `.github/workflows/ci.yml`, workflow name `CI`. Keep its triggers (`pull_request`, `push` to `main`), `permissions: contents: read`, and the pinned action versions it already uses (checkout, setup-php with PHP `8.6`, setup-node with `lts/*`). Dependabot (`.github/dependabot.yml`) keeps updating them.
2. **Job `Backend lint`:** checkout, PHP, `composer install`, then `composer lint:check` (Pint) and `composer types:check` (Larastan `max`).
3. **Job `Frontend lint`:** checkout, PHP and Node, `composer install`, `npm install`. The Wayfinder files (`resources/js/routes`, `actions`, `wayfinder`) are git-ignored (`.gitignore` lines 13–15) and generated from Laravel by the Wayfinder Vite plugin (`vite.config.ts:31`, form variants on), and the TypeScript check needs them, so generate them with the same settings (`php artisan wayfinder:generate` with form variants). Then `npm run lint` (Oxlint), `npm run format:check` (Oxfmt) and `npm run types` (TypeScript strict).
4. **Job `Tests`:** checkout, PHP, Node, `composer setup` (as today), then `php artisan test` (Pest) and `npm run test` (Vitest).
5. **Job `E2E`:**
   - checkout, PHP, Node, `composer setup` (installs, `.env`, key, migrations, `npm run build`);
   - seed the SQLite database with `php artisan db:seed` (`DatabaseSeeder`);
   - install Playwright's Chromium (the only project in `playwright.config.ts`) with its system dependencies;
   - start `php artisan serve` on `localhost:8000` in the background and wait until it answers;
   - run `npm run test:e2e` with `E2E_BASE_URL=http://localhost:8000` (and `APP_URL` set to the same);
   - on failure, upload the Playwright HTML report and traces as an artifact. In `playwright.config.ts`, the CI reporter becomes `github` **plus** `html` (today CI uses `github` only), so a report exists to upload.
6. **Remove `composer ci:check`** from `composer.json` (TDR-019). `composer check` stays the local command.
7. **Branch protection** (TDR-019): add a "CI" part to the project `README.md` "Local development" section, listing the four jobs, what each runs, and that `main` requires `Backend lint`, `Frontend lint`, `Tests` and `E2E` to pass. The repository admin (Zyad) applies the rule in GitHub's settings once the checks have run at least once.
8. **Tests:** open a PR with this change and confirm all four checks run and pass; confirm that a deliberate failure in one area (e.g. a formatting error) fails only that job (then revert it); confirm the E2E artifact is uploaded on a deliberate E2E failure (then revert it).

## Decisions taken while planning

- Two tasks: the CI checks (this task) and the PR template (T-028) — decided with the user on 2026-12-13.
- One workflow `CI` in `ci.yml` with four parallel jobs `Backend lint`, `Frontend lint`, `Tests`, `E2E`, replacing `tests.yml` — decided with the user on 2026-12-13; recorded in TDR-019.
- E2E in CI against `php artisan serve` on `http://localhost:8000` — decided with the user on 2026-12-13; recorded in TDR-019 and TDR-014.
- Failing checks block merging (branch protection on `main`) — decided with the user on 2026-12-13; recorded in TDR-019.
- Playwright report and traces uploaded on E2E failure — decided with the user on 2026-12-13; recorded in TDR-019.
- `composer ci:check` removed — decided with the user on 2026-12-13; recorded in TDR-019.

**Decided while building (2026-12-13, with the user):** the deliberate-failure checks (step 8: one area failing only its job, and the report upload on an E2E failure) were skipped. The four checks ran and passed on the PR for this task, and the user chose to move on to T-028. The two criteria they covered are marked as skipped below; they were not proven on GitHub.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] `.github/workflows/ci.yml` (workflow `CI`) exists and `tests.yml` is gone; it runs on PRs and on pushes to `main`.
- [x] A PR shows four separate checks, `Backend lint`, `Frontend lint`, `Tests`, `E2E`, each running exactly the commands in TDR-019 — checked on the PR for this task.
- ~~A failure in one area fails only its job — checked with a deliberate failure, then reverted.~~ **Skipped (2026-12-13):** not run, decided with the user.
- [x] `E2E` builds the app, serves it on `http://localhost:8000`, and the existing Playwright tests (login page, clipboard) pass there.
- ~~On an E2E failure the HTML report and traces are uploaded as an artifact — checked with a deliberate failure, then reverted.~~ **Skipped (2026-12-13):** not run, decided with the user.
- [x] `composer ci:check` no longer exists; `composer check` still runs everything locally.
- [x] README documents the jobs and the required checks for `main`.
- [x] Definition of Done (tasks/README.md) met.
