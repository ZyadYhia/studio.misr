# TDR-014 — Testing

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Decision

All tools at their latest compatible versions (TDR-001).

- **Backend tests: Pest.**
- **Frontend tests: yes**, for React components, with **Vitest + React Testing Library**.
- **End-to-end tests: yes**, with **Playwright** directly, in a real browser. They cover the full flows, e.g.:
  - customer fills the tablet form (save, cancel, language reset to Arabic),
  - staff assigns photo number(s) from the waiting list (prefix dropdown, 10-minute correction),
  - search by photo number / name / mobile, copy buttons, mark printed / not printed,
  - login with PIN, 5 wrong attempts → 3-minute lock,
  - owner report and edit history visible only to owner / super admin.

## Consequences

- Copy-to-clipboard tests need HTTPS or `localhost` (secure context) and clipboard permissions in the Playwright browser.
- Since development runs on Herd and the host on Sail (TDR-007), the Playwright suite is also run against the Sail setup before installing a release at the studio.

## Open points

None.
