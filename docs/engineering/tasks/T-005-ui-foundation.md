# T-005 — UI Foundation: Tokens, Fonts, RTL/LTR, Light/Dark, Translations

| | |
|---|---|
| Status | Done |
| Type | Feature — foundation |
| Depends on | T-001 (and T-003 for the `users.theme` / `users.locale` columns) |
| Related | T-010 (tablet language behaviour), T-022 (final brand red); T-032 (design gaps found 2026-12-19) |
| References | design-system.md (all sections), TDR-004, TDR-013; architecture.md §2 (UI, Translations), §5 (Locale) |
| Design | Theme and language controls in the [full prototype](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) — screen designs canvas (clickable), linked 2026-12-19. **Every state:** [T-005 · المظهر واللغة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T005) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The app has none of the design system yet: no logo-red tokens and status colours, no Noto fonts, no RTL / LTR per language, no per-user light / dark, and no pipeline that turns Laravel's PHP language files into i18next translations (design-system.md; TDR-004; TDR-013).

## WHY — why it matters, and why now

Every screen in later tasks needs these. Putting them in place first means screens get the right colours, direction and translations automatically instead of each task adding them (design-system.md §1; TDR-013).

It comes now in the build order because T-006, T-010, T-021, T-022 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Every screen built later automatically gets the design system: shadcn/ui tokens and status colours, Noto fonts, correct direction per language, per-user light/dark, and translations that come from Laravel's PHP language files.

### Scope

In:
- Design tokens, fonts, RTL/LTR, light/dark, i18n pipeline, base layouts for PC and tablet.

Out:
- Real screens (feature tasks). Logo (waiting on Zyad, design-system.md §6).

### Data changes

None. Writes the existing `users.theme` and `users.locale` columns (schema.md `users`, created in T-003).

### Steps

1. **Tokens** (design-system.md §1 rules, §5 values): in the main CSS file define shadcn's base tokens for `:root` (light) and `.dark` (dark) using the approved values (slate neutral, red primary from the logo), and the **status tokens** (printed, not printed, waiting for photo number, duplicate warning, locked account, failed backup — bg + foreground each). Map them with `@theme inline` so they are Tailwind classes. Keep shadcn/Tailwind defaults for spacing, radius, shadows, motion (DS-15).
2. **Size tokens** (DS-11): control height and base text for PC (40 px / 16 px) and tablet (52 px / 18 px) as tokens, applied through a tablet layout vs PC layout.
3. **Fonts** (DS-8, TDR-004): bundle **Noto Sans Arabic** and **Noto Sans** locally (no CDN, works offline); Arabic font for `ar`, Noto Sans for `en`.
4. **shadcn/ui RTL**: `"rtl": true` in `components.json`, app wrapped in `DirectionProvider`; `<html lang dir>` set from the user's locale (`ar` → `rtl`, `en` → `ltr`).
5. **Icons**: lucide-react only (DS-12).
6. **Light / dark** (DS-3, DS-6, DS-7, DS-9, DS-10): `.dark` class on `<html>`; value from `users.theme`; `null` → follow `prefers-color-scheme`; a toggle that saves the choice to the user's account (through the proper Form Request → controller → service → repository path); available to every role including "عميل".
7. **Translations** (TDR-013):
   - PHP array files per topic in `lang/ar/` and `lang/en/` (Laravel syntax: `:name`, `|` plurals).
   - A **build step** that reads those files and converts them to i18next resources (placeholders and plural forms converted), bundled at build time; runs in dev and in `npm run build`.
   - i18next + react-i18next initialised with the user's locale; language switch saved to `users.locale`.
   - **Exception, the "عميل" tablet account** (PRD 01 D1-24): the customer's language switch is **temporary**. It is not saved to `users.locale`, and the screen returns to Arabic after Save or Cancel. The light/dark choice on the tablet *is* saved and stays (DS-10).
8. **Lint guard for RTL**: Oxlint (or Tailwind) rule / review checklist item that forbids physical left/right utilities (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right`) in favour of logical ones.
9. Tests: Vitest for direction/theme/locale providers; Pest for theme/locale save; Playwright: switch language → direction flips; switch theme → persists after reload.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

**Decided while building (2026-12-15, with the user):**

- **Fonts** (step 3): bundled through laravel-vite-plugin's built-in fonts feature (`google()`), downloaded at build time and served by the app; no extra package (TDR-004).
- **Theme choices** (step 6): the toggle offers Light, Dark and Device; Device saves `users.theme = null` (DS-3 changed).
- **Where the switches live** (steps 6–7): the user menu on PC and the tablet layout's header (DS-21). The starter kit's appearance settings page, its `appearance-tabs` component, the cookie / localStorage `use-appearance` hook and the `HandleAppearance` middleware are removed here, because the per-user theme replaces them (this was listed under T-006 step 1; T-006 updated).
- **Not logged** (steps 6–7): changing one's own theme or language writes no activity row (TDR-011).
- **Translation build step** (step 7): `php artisan translations:export` + an in-repo Vite plugin exposing `virtual:translations`; keys mirror Laravel (`t('entries.saved')`); positional plurals mapped to CLDR categories; ranged plurals and `:NAME` / `:Name` stop the build. `laravel-react-i18n` was checked and rejected (TDR-013).
- **Tablet language** (step 7): the temporary switch belongs to the tablet layout, which gives the form a reset-to-Arabic call; T-010 calls it on Save / Cancel and covers it with Playwright. Here it is proven with Vitest (TDR-013; T-010 step 10 updated).
- **Four combinations** (acceptance criteria): checked with Playwright assertions (dir, lang, `.dark`, font, background) plus a screenshot attached to the report, no pixel baselines (TDR-014).
- **Herd's page widget** (Playwright): Herd injects an "Edit this page with Herd" widget (`#herd-ai-host`) that covers the sidebar's user menu on the local site; `tests/e2e/ui-foundation.spec.ts` removes it before each page. Only Herd's development widget is touched; CI has no Herd.
- **Token names** (steps 1–2): status tokens and the control-size tokens (`h-control`, `text-control`, `size-tablet`) recorded in design-system.md §4 and §5.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] All base and status tokens from design-system.md §5 exist in light and dark and are usable as Tailwind classes. *(Vitest `resources/js/tests/design-tokens.test.ts`; Playwright background colour per theme in `tests/e2e/ui-foundation.spec.ts`.)*
- [x] Fonts load from the app itself with the network disconnected. *(Playwright "the fonts load from the app itself with no internet": every non-local host cut off, both Noto fonts load.)*
- [x] `ar` renders RTL, `en` renders LTR; switching language flips direction and is saved per user — except on the "عميل" account, where it is temporary and returns to Arabic after Save / Cancel. *(Pest `UpdatePreferencesTest`; Vitest `language-switch.test.tsx`, `tablet-layout.test.tsx` (no save, reset to Arabic); Playwright language test. The tablet's Save / Cancel flow itself is T-010's Playwright test.)*
- [x] Theme: saved per user; `null` follows the device setting; works on the tablet account too. *(Pest: every role incl. Client; Vitest `theme-toggle.test.tsx`, `tablet-layout.test.tsx`; Playwright theme test with emulated device setting.)*
- [x] A translation written in `lang/ar/*.php` with `:name` and a plural appears correctly in a React component after build. *(Vitest `lib/__tests__/translations.test.tsx` through `translations:export`; Pest `ExportTranslationsTest`.)*
- [x] No physical left/right utilities in the codebase (guard in place). *(Oxlint rule `rtl/no-physical-direction-classes`; Vitest `rtl-guard.test.ts` scans resources/js incl. shadcn/ui and the Blade views.)*
- [x] Components render correctly in all four combinations (light/dark × ar/en), checked with Playwright screenshots in tests (no extra page in the app). *(Playwright "renders in … × …", screenshots attached.)*
- [x] Full check command from T-002 passes. *(`composer check`, `npm run build`, `npm run test:e2e` all passed on 2026-12-15.)*
