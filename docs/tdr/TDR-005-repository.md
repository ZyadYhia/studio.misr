# TDR-005 — Repository and Project Starting Point

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-17: starter-kit pages removed, T-021) |

## Decision

- **One monorepo**: backend and frontend live in the same Laravel project.
- **Starting point:** Laravel's official **React starter kit** (Inertia), chosen when creating the project with the Laravel installer. Latest version (TDR-001).

## What the starter kit brings (per Laravel 13 docs, checked 2026-12-09)

- Inertia + React + TypeScript + Tailwind CSS + shadcn/ui, built with Vite. Matches TDR-003 and TDR-004.
- Frontend folders under `resources/js/`: `components/`, `hooks/`, `layouts/`, `lib/`, `pages/`, `types/`.
- **Laravel Fortify** for authentication: login, registration, password reset, email verification, two-factor authentication.
- **Wayfinder** for type-safe routes between Laravel and TypeScript.
- Optional WorkOS AuthKit variant: **not usable** here, it needs internet for every login, and the app must work on the studio LAN without internet (internet is only used for backups and updates, TDR-016, TDR-017).

## Consequences

- The starter kit's auth features don't all match the PRDs (no public registration, PIN login, no email). What to keep, disable or replace is decided in TDR-009.
- **Added (2026-12-17, T-021):** the starter kit's welcome page, `/dashboard` page, top-header layout and its sample sidebar links are removed; its collapsible sidebar shell is kept as the PC navigation (design-system.md DS-18, DS-25). `/` sends each user to their landing page (PRD 03 D3-41).
- Per the docs, when a Fortify feature is disabled its route references must also be removed from the frontend, or the Vite build fails (Wayfinder).
