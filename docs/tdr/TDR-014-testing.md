# TDR-014 — Testing

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-16: manual tests by the user, T-029; 2026-12-17: navigation flow, T-021; 2026-12-21: e2e accounts removed after the run, T-008) |

## Decision

All tools at their latest compatible versions (TDR-001).

- **Backend tests: Pest.**
- **Frontend tests: yes**, for React components, with **Vitest + React Testing Library**.
- **End-to-end tests: yes**, with **Playwright** directly, in a real browser. They cover the full flows, e.g.:
  - customer fills the tablet form (save, cancel, language reset to Arabic),
  - staff assigns photo number(s) from the waiting list (prefix dropdown, 10-minute correction),
  - search by photo number / name / mobile, copy buttons, mark printed / not printed,
  - login with PIN, 5 wrong attempts → 3-minute lock,
  - owner report and edit history visible only to owner / super admin,
  - **added (2026-12-17, T-021):** each role (staff, studio owner, super admin, "عميل") lands on its page after login and sees only its sidebar items; the 403 page; the sidebar on the start side in RTL and LTR.

## Consequences

- Copy-to-clipboard tests need HTTPS or `localhost` (secure context) and clipboard permissions in the Playwright browser.
- Since development runs on Herd and the host on Sail (TDR-007), the Playwright suite is also run against the Sail setup before installing a release at the studio.
- **Added (2026-12-13):** Pest, Vitest and Playwright also run in CI on every pull request and push to `main` (`Tests` and `E2E` jobs, required to merge). In CI, Playwright runs against `php artisan serve` on `http://localhost:8000` (a secure context, so the clipboard works) (TDR-019, T-027).

- **Added (2026-12-15, T-005, decided with the user):** visual checks across light/dark × ar/en use **assertions plus attached screenshots**, not pixel baselines: Playwright asserts `dir`, `lang`, the `.dark` class, the computed font family and background colour, and attaches a screenshot to the report for a person to look at. Pixel baselines taken on macOS would never match CI's Ubuntu E2E job (TDR-019).

- **Manual tests by the user (added 2026-12-16, T-018 / T-029, decided with the user):** a check that only a person can do by hand (e.g. restoring a backup, a real upload to the owner's Google Drive) is not left inside the task that built the feature. The task is closed when its automated checks pass, and the manual test is written as a testing plan in `docs/action-to-be-taken/` and listed in **T-029**, the single task that tracks every manual test the user still has to do.

- **Added (2026-12-21, T-008, decided with the user):** an end-to-end test that creates accounts names them `e2e-…`. Accounts are never deleted in the app (PRD 03 D3-11), so after the whole run a Playwright global teardown (`tests/e2e/global-teardown.ts`) runs `php artisan` in the project and deletes the users whose username starts with `e2e-`, with their sessions, roles and activity rows. It cleans the database the project's own `.env` points at: the Herd database locally and the CI database; a run against another setup through `E2E_BASE_URL` (e.g. Sail) leaves its accounts there.

## Open points

None.
