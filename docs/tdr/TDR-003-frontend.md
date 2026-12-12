# TDR-003 — Frontend: React, Inertia, TypeScript, Vite

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Decision

- **UI library:** React, latest version compatible with Inertia (TDR-001).
- **Bridge to Laravel:** Inertia.js, latest version compatible with Laravel.
- **Language:** **TypeScript only.** No JavaScript files in the frontend, ever.
- **Build tool:** **Vite**, as shipped by default with Laravel + Inertia + React.
- **Node.js:** always the **latest LTS** release. Never a Current/odd-numbered or pre-release line.
