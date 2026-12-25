# T-022 — Studio Logo and Final Brand Red

| | |
|---|---|
| Status | Done |
| Last groomed | 2026-12-24 |
| Type | Feature |
| Depends on | T-005, T-006, T-021 |
| Related | — |
| References | design-system.md DS-2, DS-5, DS-15, DS-16, DS-17, DS-19, DS-20, §5, §6 "Waiting on"; TDR-004; architecture.md §2 (UI) |
| Design | [Logo in the sidebar](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) · [Logo on login](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Login) · [Logo on the tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) — screen designs canvas, added 2026-12-17. **Every state:** [T-022 · اللوجو](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T022) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The app doesn't show the studio's logo, and the primary red is Tailwind's red-600 / red-500, chosen to follow the logo but not checked against it (design-system.md DS-5, DS-16, §6 "Waiting on").

## WHY — why it matters, and why now

design-system.md takes its colours from the logo (DS-16). ~~The task is blocked until the logo file arrives (design-system.md §6).~~ **Changed (2026-12-24, grooming):** the logo arrived on 2026-12-12, and the current file is used now; a high-resolution file replaces it later under the same name (design-system.md §6). T-032 left a place for the logo in the sidebar, the phone menu sheet, the tablet header and the login card.

## HOW — how we will solve it

### Outcome

The studio's logo appears in the sidebar header, the phone menu sheet, the "عميل" tablet header and on the login screen, in light and dark mode, Arabic and English; the favicon is the logo; and the primary red matches the logo exactly.

### Scope

In:
- ~~Logo files in the app, header (T-021) and login screen (T-006).~~ **Changed (2026-12-24, grooming, DS-2):** the logo file in the app's frontend assets, shown in the sidebar header (T-021; the logo alone when collapsed to icons), the phone menu sheet's header (T-032), the "عميل" tablet header (T-032) and the login card (T-006, T-032).
- The favicon from the logo (DS-20).
- Fine-tuning `--primary` / `--ring` to the logo red.
- Reviewing spacing, radius, shadows and motion once the logo is in (DS-15).

Out:
- Any new colour, screen or brand element that isn't in design-system.md.
- The starter kit's unused files with the Laravel mark (`resources/js/layouts/auth/auth-card-layout.tsx`, `auth-split-layout.tsx`, `resources/js/components/app-logo-icon.tsx`): nothing imports them; found while grooming on 2026-12-24 and left as they are.

### Data changes

None.

### Steps

1. **Logo file:** received 2026-12-12, cut out of the business card: `docs/brand/misr-studio-logo.png` (180 × 277 px, transparent background). ~~Swap in the high-resolution file when the studio sends it (design-system.md §6).~~ **Changed (2026-12-24, grooming):** this file is used now; it stays sharp at every size the designs use. The high-resolution file replaces it later under the same name, with no other change (design-system.md §6).
2. **Files:** store the logo in the repo's frontend assets, bundled locally (no external link, the app runs offline on the LAN). The file is `resources/images/misr-studio-logo.png` (a copy of `docs/brand/misr-studio-logo.png`), imported by one component so Vite bundles it.
3. ~~**Header and login screen** (DS-2): show the logo in the PC header (T-021) and on the login screen (T-006).~~ **Changed (2026-12-24, grooming, DS-2):** **Where it shows**, as the Main, Login and Tablet artboards show:
   - **Sidebar header** (`resources/js/components/app-logo.tsx`, `app-sidebar.tsx`): the logo before «Misr Studio» and the subtitle; when the sidebar is collapsed to icons, the logo alone (the header is already as tall as the logo, `app-sidebar.tsx:47`).
   - **Phone menu sheet header** (same component, DS-29): the logo in the place T-032 left, before «Misr Studio» and the close button.
   - **"عميل" tablet header** (`resources/js/layouts/tablet-layout.tsx`): the logo, 48 × 62 px, before «Misr Studio».
   - **Login card** (`resources/js/layouts/auth/auth-simple-layout.tsx`): the logo centred above the title, 88 × 112 px (DS-28).

   Alt text translated (TDR-013). Placement uses logical classes so it sits correctly in RTL and LTR (design-system.md §1).
4. **Dark mode** (DS-3): ~~the logo is mainly white and red (DS-16), so~~ check it on the dark background (slate-950); if any part can't be seen, place the logo on a small light rounded badge in dark mode (DS-19). ~~The designs show the same image in dark with no badge.~~ **Changed (2026-12-24, while building):** the check found the top of the hair can't be seen, so in dark mode the logo sits on a white rounded badge the size of its box (DS-19), and the screen designs are updated to show it.
5. **Primary red** (DS-5, DS-17): done in the spec — the `brand` scale, `--primary`, `--ring`, `--brand` and `--brand-orange` are recorded in design-system.md §5. Here only check that T-005's tokens match those values (checked while grooming on 2026-12-24: `resources/css/app.css:17-216` matches §5).
6. **DS-15 review:** look at spacing, radius, shadows and motion with the logo in place; record any change in design-system.md, or record "no change". Done 2026-12-24: no change, recorded in DS-15.
7. **Favicon** (DS-20): ~~generate the favicon from the logo, bundled locally (no external request); replace the starter kit's icon.~~ **Changed (2026-12-24, grooming, DS-20):** the whole logo centred in a transparent square, made once from the logo and committed (no package): `public/favicon.ico`, `public/favicon.png` (32 × 32) and `public/apple-touch-icon.png`. Remove the starter kit's `public/favicon.svg` and its `<link>` in `resources/views/app.blade.php`, and link `favicon.png` there.
8. Tests: Vitest for the sidebar header (open and collapsed), the tablet header and the login card rendering the logo with its alt text; Playwright screenshots of the login screen in light / dark ~~and Arabic / English~~, and a check that the favicon links point to local files. **Changed (2026-12-25, review):** the login screen is always in Arabic, since a guest gets the default language (PRD 00 D21), so English (LTR) is checked on the sidebar and the tablet header instead.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Dark-mode logo** (open question 2): the same logo file; checked on slate-950, and only if a part can't be seen it sits on a small light rounded badge in dark mode. Recorded in design-system.md DS-19.
- **Favicon** (open question 3): yes, made from the logo and bundled locally. Recorded in design-system.md DS-20.
- ~~The high-resolution logo file is still wanted from the studio (design-system.md §6); it changes no decision here.~~ See below.

Decided with the user on 2026-12-24 while grooming:

- **The current logo file is used now:** it is sharp at every size the designs use (largest 88 × 112 px on login). The high-resolution file is still wanted, replaces the file under the same name when it arrives, and blocks nothing — decided with the user on 2026-12-24 while grooming; recorded in design-system.md §6.
- **Where the logo shows:** the sidebar header (the logo alone when collapsed), the phone menu sheet header, the "عميل" tablet header and the login card, as designed — decided with the user on 2026-12-24 while grooming; recorded in design-system.md DS-2.
- **Favicon:** the whole logo centred in a transparent square; files `favicon.ico`, `favicon.png` (32 × 32) and `apple-touch-icon.png`, and the starter kit's `favicon.svg` removed — decided with the user on 2026-12-24 while grooming; recorded in design-system.md DS-20.
- **Decided while building (2026-12-24, with the user):** the logo's alt text is «Misr Studio» in Arabic and English, as the designs show, from a new lang key `navigation.logo_alt` — recorded in design-system.md DS-2.
- **Decided while building (2026-12-24, with the user):** the DS-19 check on the dark background found the top of the black hair can't be seen, so in dark mode the logo sits on a white rounded badge: the designed logo box itself with a small inner padding (2 / 3 / 6 px), `rounded-md` in the sidebar and sheet, `rounded-lg` on the tablet and login — recorded in design-system.md DS-19. The screen designs (Main, Login, Tablet artboards) are updated to show it, for the user to review.

## Open questions (answer before starting)

None. Answered on 2026-12-12 and 2026-12-24 (see above).

## Acceptance criteria

- [x] ~~Logo shows in the header and on the login screen, in light and dark, RTL and LTR.~~ Logo shows in the sidebar header (alone when collapsed), the phone menu sheet header, the "عميل" tablet header and the login card, at the designed sizes, in light and dark, RTL and LTR (Vitest + Playwright). Proof: `studio-logo.test.tsx`, `tablet-layout.test.tsx`; `tests/e2e/logo.spec.ts` (login, sidebar open and collapsed, phone sheet, tablet in Arabic and English; the dark badge in all four places) and `navigation.spec.ts` (sidebar logo in English, LTR).
- [x] Logo is bundled locally; no external request. Proof: imported from `resources/images/` and built by Vite; `studio-logo.test.tsx` checks the src is not an `http(s)` link.
- [x] Primary red matches the logo; final values recorded in design-system.md §5; contrast still readable (spec side done 2026-12-12, DS-17).
- [x] Favicon is the whole logo in a square, bundled locally as `favicon.ico`, `favicon.png` and `apple-touch-icon.png`; `favicon.svg` and its link removed (DS-20). Proof: `logo.spec.ts` "favicon" test (the three links, each served as an image; `/favicon.svg` is 404).
- [x] DS-15 review done and recorded. Proof: design-system.md DS-15 "Revisited (2026-12-24, T-022): no change"; step 6.
- [x] ~~design-system.md §6 "Waiting on" cleared.~~ **Changed (2026-12-24):** design-system.md §6 says the high-resolution file is a later file swap that blocks nothing (done while grooming). Proof: design-system.md §6 (it also names both logo copies).
- [x] Definition of Done (tasks/README.md) met: `composer check`, `npm run build` and `npm run test:e2e` (41/41) pass; all 7 states on the T022 board match; the updated designs (dark badge) approved by the user on 2026-12-24.

## Grooming log

### 2026-12-24

- Baseline: last changed on 2026-12-19 (commit `676665c`).
- Stale since baseline: steps 2–3 put the logo in a "PC header", but T-021 put it at the top of the sidebar (`docs/action-to-be-taken/T-021-tasks-to-groom.md` #2); T-032 left logo places in the phone menu sheet and the tablet header that the scope didn't list; design-system.md §6 kept the task waiting for a high-resolution file.
- Code checked: `resources/js/components/app-logo.tsx` (name and subtitle only), `app-sidebar.tsx:41-66` (header as tall as the logo), `resources/js/layouts/tablet-layout.tsx:25` (name only), `resources/js/layouts/auth/auth-simple-layout.tsx` (no logo yet), `resources/css/app.css:17-216` (tokens match §5), `public/favicon.ico`, `favicon.svg`, `apple-touch-icon.png` and `resources/views/app.blade.php:33-35` (starter kit icons). Designs: `Login.dc.html` (88 × 112 px), `Tablet.dc.html` (48 × 62 px), `Main.dc.html` (sidebar, logo alone when collapsed), board `T022.dc.html`.
- Impact on current code: the four layouts and components above, their Vitest tests, the Playwright login tests, `public/` and `app.blade.php`. The unused starter files with the Laravel mark stay out of scope.
- Decided with the user: build with the current logo file → design-system.md §6; logo in the sidebar, phone menu sheet, tablet header and login → DS-2; favicon as the whole logo in a square with `.ico` + `.png` files and no `.svg` → DS-20.
- Still open: none.
- Result: Ready to build.
