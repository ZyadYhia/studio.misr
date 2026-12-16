# TDR-013 — Localization (Arabic / English UI)

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 (updated 2026-12-15: build step, plural mapping, tablet switch, T-005; 2026-12-17: tablet layout choice, navigation texts, T-021) |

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

### How the build step works (added 2026-12-15, T-005, decided with the user)

- **An artisan command, `php artisan translations:export`,** reads every `lang/{ar,en}/*.php` file with PHP itself and prints the i18next resources as JSON. A small in-repo **Vite plugin** runs it and exposes the result as a virtual module (`virtual:translations`) that is bundled into the app. In `npm run dev` it runs again when a `lang/*.php` file changes. Nothing generated is committed.
- **Keys mirror Laravel:** one i18next namespace whose top level is the file name, so `t('entries.saved')` in React reads the same string as `__('entries.saved')` in PHP.
- **Placeholders:** `:name` becomes `{{name}}`.
- **Plurals:** the `|`-separated forms are mapped **by position** to the locale's CLDR plural categories, in Laravel's own order: Arabic `zero, one, two, few, many, other`; English `one, other` (i18next keys `key_zero`, `key_one`, …). `:count` becomes `{{count}}`, filled by i18next's `count` option.
- **Not supported, the build stops:** Laravel forms with no i18next equivalent, namely **ranged / explicit plurals** (`{0} …|[1,19] …|[20,*] …`) and the **case variants** `:NAME` / `:Name`. The command fails with an error naming the file and the key, so no string can show wrongly.
- **Checked and rejected (2026-12-15):** the `laravel-react-i18n` package (reads Laravel syntax as-is). Its last release (2.0.5) is from October 2024, it depends on React 18 as a normal dependency (so it installs a second React next to the app's React 19), and its open issues report crashes on React 19.

### The "عميل" tablet's language switch (added 2026-12-15, T-005, decided with the user)

The temporary language switch (PRD 01 D1-24) belongs to the **tablet layout**, which only the "عميل" customer form uses (D1-23): it changes the language and direction on screen without saving to `users.locale`, and gives the form a way to go back to Arabic, which the form calls after Save or Cancel (T-010). The PC layout's switch saves to `users.locale`. ~~No role name is checked (TDR-010).~~ **Changed (2026-12-17, T-021):** the page uses the tablet layout when the server marks the user as the "عميل" account (`navigation.tablet`), which checks the fixed "عميل" role by name, one of the exceptions in TDR-010. The sidebar, placeholder-screen and 403 texts are in `lang/{ar,en}/navigation.php` (design-system.md DS-25).

## Consequences

- i18next does not read Laravel's `:name` placeholders or `|` plural forms on its own. The build step converts them (decision above). Nobody edits frontend translation files by hand.
- Changing a translation needs a new frontend build (`npm run build`) on the host to show up. Fits the on-prem update flow (TDR-017).
- The build must run where PHP and the Laravel project are available (it needs to read the PHP lang files), which is true on both machines (Herd on the development PC, Sail on the host, TDR-007).

## Open points

None.
