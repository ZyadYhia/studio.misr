# TDR-013 — Localization (Arabic / English UI)

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |

## Context

The UI is Arabic by default; each user picks Arabic or English (PRD 00 D21). The tablet returns to Arabic after Save/Cancel (PRD 01 D1-24). Caption text itself is always Arabic and is not translated.

## Decision

- **Frontend translation library:** **i18next** with **react-i18next**, latest compatible versions (TDR-001).
- **Single source of truth:** the translation strings live in **Laravel's language files (PHP side)**, not in separate frontend translation files. i18next loads its resources from those Laravel files.
- **File format:** Laravel **PHP array files**, split by topic (e.g. `lang/ar/entries.php`, `lang/en/entries.php`).
- **Placeholders and plurals are written in Laravel's format** (`:name`, `|`-separated plural forms). The frontend never has its own syntax; everything lives in Laravel.
- **Conversion at build time:** the build step that reads the PHP files also converts Laravel's `:name` placeholders and `|` plural forms into i18next's format. No custom runtime handler in i18next.
- **Direction switches with the language:** RTL for Arabic, LTR for English (TDR-004).
- **Delivery: at build time.** During the frontend build, the Laravel translation files are read and turned into resources that i18next bundles. No runtime fetch, no translations sent with each page.

## Consequences

- i18next does not read Laravel's `:name` placeholders or `|` plural forms on its own. The build step converts them (decision above). Nobody edits frontend translation files by hand.
- Changing a translation needs a new frontend build (`npm run build`) on the host to show up. Fits the on-prem update flow (TDR-017).
- The build must run where PHP and the Laravel project are available (it needs to read the PHP lang files), which is true on both machines (Herd on the development PC, Sail on the host, TDR-007).

## Open points

None.
