# TDR-019 — Continuous Integration and Pull Requests

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-13 (template sections changed 2026-12-13, T-028; Reverb in the E2E job added 2026-12-16, T-007) |

## Context

The code is hosted on a private GitHub repository (TDR-017). Until now one GitHub Actions workflow (`.github/workflows/tests.yml`) ran a single job, `composer ci:check`, on pull requests and on pushes to `main`. That job runs the backend and frontend checks and the unit / component tests (TDR-015, TDR-014), but **not** the Playwright end-to-end tests, and a PR shows it as one check, so a failure doesn't say which area broke. Pull requests have no description template. T-002 left the CI pipeline out of scope as "not decided".

Decided with Zyad on 2026-12-13 (T-027, T-028).

## Decision

**CI (GitHub Actions)**

- **One workflow, `.github/workflows/ci.yml`, named `CI`** (replaces `tests.yml`). It runs on every pull request and on every push to `main`, as before.
- **Four jobs that run in parallel**, each shown as its own check on the PR:

  | Job | Runs |
  |---|---|
  | `Backend lint` | Pint (`composer lint:check`) and Larastan at `max` (`composer types:check`) |
  | `Frontend lint` | Oxlint (`npm run lint`), Oxfmt (`npm run format:check`) and the strict TypeScript check (`npm run types`) |
  | `Tests` | Pest (`php artisan test`) and Vitest (`npm run test`) |
  | `E2E` | Production build (`npm run build`), then Playwright (`npm run test:e2e`) |

- **E2E server in CI:** the app is served with **`php artisan serve` on `http://localhost:8000`** with a SQLite database that is migrated and seeded (`DatabaseSeeder`; the job sets CI-only test values for the first-account `.env` keys, TDR-009, added 2026-12-15, T-006), and Playwright points to it through `E2E_BASE_URL`. `localhost` is a secure context, so the clipboard tests work without HTTPS (TDR-014).
- **Reverb in the E2E job (decided with the user on 2026-12-16, T-007):** the E2E job also starts **Reverb** next to `php artisan serve`, so the live-update tests run in CI. The job runs `php artisan reverb:start` with CI-only `REVERB_*` test values, and Echo connects over plain `ws://localhost:8080` (the app itself is on `http://localhost:8000`); on Herd and on the studio host it stays `wss://` (TDR-018).
- **On an E2E failure**, the Playwright HTML report and traces are uploaded as an artifact of the run (GitHub's default retention).
- **`composer ci:check` is removed**: CI calls the individual scripts per job. `composer check` stays as the single local command that runs everything.
- **Failing checks block merging:** branch protection on `main` requires the four checks (`Backend lint`, `Frontend lint`, `Tests`, `E2E`) to pass before a PR can be merged. Branch protection is a GitHub repository setting, applied by the repository admin.

**Pull request description template**

- **`.github/pull_request_template.md`**, filled in on every PR.
- ~~Sections: 1. Task and summary; 2. Specs updated; 3. Checks and Definition of Done (tick boxes for the three commands and every Definition of Done item); 4. Screenshots.~~ **Changed (2026-12-13):** a reviewer-focused template, chosen by the user after seeing the first one (T-028). Sections, in this order:
  1. **Summary** — what the PR does and why, in one or two sentences.
  2. **Task** — `Closes [T-XXX](docs/engineering/tasks/…)`.
  3. **Type of change** — tick boxes: Feature, Bug fix, Docs / specs only, CI / tooling, Refactor.
  4. **What changed** — bullet list of the main changes, grouped by area.
  5. **How to test** — steps a reviewer follows to see it working.
  6. **Specs updated** — PRD, TDR and engineering documents changed, with decision IDs, or "None".
  7. **Checklist** — tick boxes: `composer check` passes, `npm run build` passes, `npm run test:e2e` passes, Definition of Done met (`docs/engineering/tasks/README.md`), task status updated in the task file and the index.
  8. **Screenshots** — before / after for screen changes (light / dark, Arabic / English), or "None".
  9. **Notes for the reviewer** — what to look at closely, risks, follow-ups.

## Alternatives considered

- **Keep `tests.yml` as one job and add a separate E2E workflow** — a lint failure and a test failure would still show as the same check.
- **One workflow file per check** — four files repeating the same setup steps, for no gain over four jobs in one file.
- **E2E against Laravel Sail in CI** — closer to the studio host (TDR-007), but Sail is only set up in T-019, and the Sail run before each release is already required by TDR-014.
- **Report-only checks (no branch protection)** — a PR could be merged with failing checks, against the Definition of Done.

## Consequences

- Every PR shows four named checks; the failing area is visible at a glance.
- The E2E job is the slowest one (build + browser install + server start); it runs in parallel with the others.
- The E2E tests need data that `DatabaseSeeder` creates; tests that need more data set it up themselves.
- The Playwright suite still runs against the Sail setup before a release (TDR-014); CI doesn't replace that.
- Renaming the checks later means updating the branch protection rule too.
