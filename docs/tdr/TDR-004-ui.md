# TDR-004 — UI: Styling and Components

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Decision

- **Styling:** Tailwind CSS, latest compatible version (TDR-001).
- **Components:** **shadcn/ui**, latest compatible version (components copied into the repo and owned by the project, built on Tailwind). Both come with the Laravel React starter kit (TDR-005).
- **Arabic font: Noto Sans Arabic**, bundled locally with the app (no internet at runtime).
- **Text direction follows the language:** RTL when the user's language is Arabic, LTR when English, switching automatically (shadcn RTL support + `DirectionProvider` + `<html dir>`).

## Notes from research (2026-12-09)

- shadcn/ui has built-in **RTL support** for Vite projects: `components.json` gets `"rtl": true`, the app is wrapped in a `DirectionProvider`, and components added by the CLI come RTL-ready. This fits the Arabic-default UI (PRD 00 D21).
- shadcn/ui's current setup assumes Tailwind v4 syntax.

## Open points

None.
