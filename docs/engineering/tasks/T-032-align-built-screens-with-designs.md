# T-032 — Built Screens Match Their Designs: Login, App Shell, 403, Theme and Language Controls

| | |
|---|---|
| Status | Done |
| Type | Bug — built screens differ from their designs |
| Depends on | T-005, T-006, T-007, T-021 |
| Related | T-030 and T-031 (merged into this task on 2026-12-19); T-022 (logo, stays separate); T-024 («حسابي» in the user menu, stays there); T-026 (failed-backup banner, stays there) |
| References | design-system.md DS-3, DS-9, DS-13, DS-18, DS-21, DS-25 – DS-29, DS-31, §1, §5; PRD 03 D3-16, D3-20, D3-27, D3-41, D3-46; TDR-004, TDR-009, TDR-013, TDR-014, TDR-018; architecture.md §2 (UI, Translations) |
| Design | [Login](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Login) · [Full prototype: shell, sidebar, user menu, header](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) · [Not allowed (403)](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-SystemPages) · [Tablet header](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) — screen designs canvas. **Every state:** [T-005 · المظهر واللغة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T005) · [T-006 · T-030 · تسجيل الدخول](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T006) · [T-021 · T-031 · التنقل والإطار العام](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T021) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The screens of the tasks already Done (T-005, T-006, T-021) don't match their designs. Checked on 2026-12-19 on the local site after `npm run build`, with screenshots of every state on the task boards and against the design sources:

**Bug — Arabic layout (T-021, DS-18):**
- In Arabic the sidebar is on the **left**, and the content stops short of the right edge, leaving an empty strip where the sidebar should be (owner, staff, super admin, collapsed, light and dark). On phone width the menu sheet also opens from the left. English is correct. Cause: `resources/js/components/app-sidebar.tsx:32` flips `side` to `right` in RTL, while `resources/js/components/ui/sidebar.tsx:229` already places `side` with logical classes (`start-0` / `end-0`), so the two flips cancel out. DS-18 says the sidebar is on the start side (right in Arabic).

**Login (T-006; was T-030; DS-28, DS-13):**
- Starter-kit plain layout on the page background, with the Laravel mark; the design is a card (max 420 px) on `--muted` with a 4 px `--brand` bar on its top, and the logo above the title (logo file: T-022).
- Wrong details show as red text under the username field; the 3-minute lock (D3-27) the same. The design shows both as an Alert above the form: destructive for wrong details, locked-account colours with a `Lock` icon for the lock.

**App shell (T-021; was T-031; DS-27, DS-29):**
- Sidebar is the **inset** variant; the design is the flat variant with a border on its content side.
- Sidebar header shows «Laravel»; the design shows «Misr Studio» with the subtitle «نظام بيانات الصور» / "Photo captions system" (hidden when collapsed).
- Active item has no 3 px `--brand` marker on its start side.
- Header: no 3 px `--brand` line along its top, no divider and breadcrumb, no live-connection indicator (DS-27).
- On phone width the header button is the panel icon; the design uses the menu (`Menu`) icon there.

**User menu and avatar (T-005, T-021; DS-21, DS-29):**
- Language and theme are outline toggle groups; the design uses segmented controls (`bg-muted` track, the chosen option a raised `bg-background` pill), full width in the menu.
- The avatar shows two letters (e.g. «TU»); the design shows one letter (the first letter of the name).
- The sidebar footer shows the name only; the design shows the name and, under it, the user's role.

**403 page (T-021; was T-031; DS-25, DS-29):** a heading and a button at the top start of the page; the design is a centred empty state with a `Ban` icon in a 56 px rounded square.

**Tablet header (T-005; DS-9, DS-21):** language and theme controls only, with three text options for the theme (فاتح / داكن / حسب الجهاز). The design has a 4 px `--brand` line on top, the logo (T-022) and «Misr Studio», and on the end side the language control and a theme control with **two icon-only options** (sun = light, moon = dark).

**App name:** `APP_NAME=Laravel` (`.env.example`), so the browser tab reads «تقرير الطباعة - ${APP_NAME}» (the variable isn't filled in) and the sidebar says «Laravel»; the designs name the app «Misr Studio».

## WHY — why it matters, and why now

The screen designs come first (design-system.md DS-26, DS-31): a built screen that doesn't match its design gets a new task. The user asked on 2026-12-19 to check every Done task against the three design canvases and to put **every** gap in **one** task that brings the Done tasks in line. T-030 and T-031 had already planned part of this (login, shell, 403); they are merged here so there is one task for it. The Arabic sidebar bug matters most: Arabic is the studio's main language, and every staff, owner and super-admin screen (T-008 – T-017, T-024 – T-026) is built inside this shell.

## HOW — how we will solve it

### Scope

In:
- Sidebar on the start side in Arabic and English, on PC and phone width (DS-18).
- Everything T-030 planned for the login screen (layout, errors as Alerts, separate `locked` error key).
- Everything T-031 planned for the shell, user menu, header, live indicator, tokens and 403 page.
- Phone-width menu button icon; one-letter avatar; role under the name in the sidebar footer.
- Tablet header as designed (brand line, «Misr Studio», place for the logo, language control, two-option icon theme control).
- `APP_NAME` «Misr Studio» and a correct tab title.

Out:
- The logo image itself in the sidebar, login and tablet, and the favicon (T-022). This task leaves the place for it.
- «حسابي» / "My account" in the user menu (T-024).
- The failed-backup banner (T-026).
- Menu items, groups, permissions, landing pages and how login works — unchanged (T-006, T-021, TDR-009, D3-41).

### Data changes

None.

### Steps

1. **Sidebar side** (DS-18): pass `side="left"` always in `app-sidebar.tsx` (the shadcn/ui sidebar already maps it to the start side with logical classes), check the desktop sidebar, its gap element, the rail, and the phone sheet (`side` passed to `Sheet` in `ui/sidebar.tsx`) all land on the right in Arabic and the left in English. Add a Playwright check of the sidebar's position in both languages.
2. **Tokens** (design-system.md §5, DS-27): `--live-connected` (green-600) and `--live-disconnected` (amber-500) in `:root` and `.dark`, with their `@theme inline` entries (§1).
3. **Sidebar look** (DS-29, DS-18): flat variant with a border on its content side; header «Misr Studio» + subtitle (`navigation.app_subtitle`, Arabic and English), hidden when collapsed, with the logo place left for T-022; active item: `--sidebar-accent` background, `--primary` icon, 3 px `--brand` marker on its start side; logical classes only.
4. **Sidebar footer** (DS-29): the avatar shows one letter — the first letter of the name (`use-initials.ts`); under the name, the user's role (PRD 03 D3-46): built-in roles from `lang/ar` and `lang/en` (`roles.super_admin` «مدير النظام» / "Super admin", `roles.studio_owner` «صاحب الاستوديو» / "Studio owner", `roles.staff` «موظف» / "Staff", `roles.client` «عميل» / "Client (عميل)", the texts in the Main artboard), a role made later by its saved name. Share what the footer needs from `HandleInertiaRequests` (no model leaves the service layer, architecture.md §5).
5. **Header** (DS-29): 56 px, 3 px `bg-brand` line along its top, collapse button (PC) / `Menu` icon button (phone width), a 1 px divider, the breadcrumb, and the live indicator at its end.
6. **Live-connection indicator** (DS-27, TDR-018): reads the Echo connection state from T-007's setup; green dot + «متصل — التحديث مباشر» / "Connected — live updates" when connected, amber dot + «غير متصل — جاري إعادة الاتصال» / "Offline — reconnecting" otherwise; hidden at phone width; not on the tablet. Texts in `lang/ar` and `lang/en` (TDR-013).
7. **Segmented controls** (DS-29): restyle `LanguageSwitch` and `ThemeToggle` (one shared look on shadcn/ui ToggleGroup) as a `bg-muted` track with the chosen option as a raised `bg-background` pill, full width in the user menu, keeping their accessible names and `data-test` hooks.
8. **Tablet header** (DS-9 as changed on 2026-12-19, DS-21): 4 px `bg-brand` line on top; logo place (T-022) and «Misr Studio»; on the end side the language segmented control and a theme segmented control with two icon-only options (lucide `Sun`, `Moon`) with accessible names «فاتح» / «داكن». While the account follows the device (`theme` null, DS-7), the option matching how the screen looks now is shown as chosen; choosing one saves it (DS-9).
9. **403 page** (DS-25, DS-29, D3-41): centred empty state — `Ban` icon in a 56 px rounded square with the soft brand fill (`brand-50` / `brand-950`, `--primary` text), title, message, primary button back to the landing page; no button when the user has no allowed screen. Texts unchanged (`navigation.forbidden.*`).
10. **Login layout** (DS-28): the auth layout as a card (max width 420 px) centred on `bg-muted`, with a 4 px `bg-brand` bar on the card's top; the starter kit's Laravel mark removed and the logo place left above the title (T-022).
11. **Login errors** (DS-28, DS-13, D3-27): send the lock message (`auth.locked`, `app/Providers/FortifyServiceProvider.php`) under its own error key `locked`; wrong details (`auth.failed`) stay on `username`. The page shows wrong details as a destructive Alert with `TriangleAlert`, and the lock as an Alert in `bg-status-locked-account text-status-locked-account-foreground` with `Lock`, both above the form; field-level messages (empty field) stay under their field. Update the T-006 Pest test that reads the lock message to the new key.
12. **App name**: `APP_NAME="Misr Studio"` in `.env.example` (and a note in the report that the local `.env` needs the same line); check the tab title reads «<page> - Misr Studio» in dev (`npm run dev`) and in the build, fixing how `VITE_APP_NAME` is read if `${APP_NAME}` still isn't filled in.
13. Keep T-005, T-006 and T-021 behaviour and their `data-test` hooks, so their tests keep passing.
14. **Tests** (TDR-014): Pest — the lock message under `locked`; what the sidebar footer needs is shared. Vitest — live indicator in both states (mocked connection), Arabic and English; segmented controls keep accessible names and selected state; one-letter avatar; role under the name; 403 with and without the button; login card and both Alerts in RTL and LTR; tablet theme control with two options. Playwright — sidebar on the right in Arabic and the left in English (PC and phone sheet); a wrong PIN shows the destructive Alert above the form, 5 wrong attempts show the locked Alert; the indicator shows "connected" once Reverb is up; screenshots of login, shell (expanded, collapsed, phone), user menu, 403 and tablet in light / dark, RTL / LTR, compared with every state on the T005, T006 and T021 boards.

## Decisions taken while planning

- One task for every design gap in the Done tasks; T-030 and T-031 are merged into it and not built on their own — decided with the user on 2026-12-19.
- The tablet's theme control has two icon-only options (light, dark), as the Tablet artboard shows; the PC user menu keeps three (DS-3) — decided with the user on 2026-12-19; recorded in design-system.md DS-9.
- Avatar with one letter and the role under the name, as the design shows — decided with the user on 2026-12-19.
- `APP_NAME` becomes «Misr Studio» and the tab title is fixed in this task — decided with the user on 2026-12-19.
- The tablet's theme control shows the option matching the current look as chosen while the account follows the device — decided with the user on 2026-12-19; recorded in design-system.md DS-9.
- The role under the name: built-in roles by their translated label (texts from the Main artboard), a role made later by its saved name — decided with the user on 2026-12-19; recorded in PRD 03 D3-46.
- Everything decided for T-030 and T-031 on 2026-12-17 (DS-27, DS-28, DS-29) carries over unchanged.
- **Decided while building (2026-12-19, with the user):** the phone menu sheet gets the designed header (logo place, «Misr Studio», close button) and a footer that looks like the design (avatar, name, role) but keeps opening the user menu, so language and theme stay reachable on a phone — recorded in design-system.md DS-29.
- **Decided while building (2026-12-19, with the user):** every page shows its title in the header breadcrumb (placeholder screens their menu title, 403 «غير مسموح» / "Not allowed") — recorded in design-system.md DS-29.
- **Decided while building (2026-12-19, with the user):** the English login and 403 texts follow the design's wording ("Pick your name, then type your PIN or password", "Pick your name", "Type the username", "Pick from the list", "The login details are not correct", "This account is locked for a while after wrong attempts. Try again in :minutes minutes.", "Back to my home page"); the Arabic texts already matched. This changes step 9's "texts unchanged" for the English 403 button only.
- **Decided while building (2026-12-19, with the user):** the footer shows the account's one role (D3-39), nothing when it has none — recorded in PRD 03 D3-46.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] In Arabic the sidebar is on the right and the content fills the rest of the width; in English it is on the left — PC, collapsed and phone sheet — tested.
- [x] The login screen matches the Login artboard and every state on the T006 board (normal, typing the username, wrong details, locked, dark, English, phone width) — checked with screenshots.
- [x] Wrong details show a destructive Alert above the form; the 3-minute lock shows the locked-account Alert — tested.
- [x] Sidebar, header, footer (one-letter avatar, role under the name) and user menu match the Main artboard and every state on the T021 board — checked in light / dark, RTL / LTR, expanded / collapsed / phone width.
- [x] Live indicator shows connected / not connected with the DS-27 colours and texts, hidden at phone width, absent on the tablet — tested.
- [x] Language and theme are segmented controls in the user menu; the tablet header matches the Tablet artboard with the two-option icon theme control — tested.
- [x] The 403 page matches the SystemPages artboard, with and without the way back — tested.
- [x] Every state on the T005 board matches (user menu open, tablet header, dark, English, phone width) — checked with screenshots.
- [x] The tab title reads «<page> - Misr Studio»; nothing shows «Laravel» or «${APP_NAME}».
- [x] T-005, T-006 and T-021 behaviour unchanged; their tests pass (the lock test now reads the `locked` key).
- [x] Definition of Done (tasks/README.md) met.
