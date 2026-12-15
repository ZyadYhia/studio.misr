# TDR-004 — UI: Styling and Components

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-15: how fonts are bundled, T-005) |

## Decision

- **Styling:** Tailwind CSS, latest compatible version (TDR-001).
- **Components:** **shadcn/ui**, latest compatible version (components copied into the repo and owned by the project, built on Tailwind). Both come with the Laravel React starter kit (TDR-005).
- **Arabic font: Noto Sans Arabic**, bundled locally with the app (no internet at runtime).
- **Text direction follows the language:** RTL when the user's language is Arabic, LTR when English, switching automatically (shadcn RTL support + `DirectionProvider` + `<html dir>`).

- **How the fonts are bundled (added 2026-12-15, T-005, decided with the user):** Noto Sans Arabic and Noto Sans (DS-8) go through **laravel-vite-plugin's built-in fonts feature** (`google('Noto Sans Arabic')`, `google('Noto Sans')` in `vite.config.ts`, printed by the `@fonts` Blade directive). The build downloads the font files once (cached in `node_modules/.cache`) and emits them into `public/build`, so the app serves them itself and they work with no internet at runtime. No extra package. The build needs internet the first time, which the update flow already has (TDR-017).

## Notes from research (2026-12-09)

- shadcn/ui has built-in **RTL support** for Vite projects: `components.json` gets `"rtl": true`, the app is wrapped in a `DirectionProvider`, and components added by the CLI come RTL-ready. This fits the Arabic-default UI (PRD 00 D21).
- shadcn/ui's current setup assumes Tailwind v4 syntax.

## Open points

None.
