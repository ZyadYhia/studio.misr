# T-031 — App Shell and 403 Page Match Their Design

> **⛔ Do not build this task.** All of its work was moved to [T-032](T-032-align-built-screens-with-designs.md) on 2026-12-19 (decided with the user), and nothing is left here to build. Build [T-032](T-032-align-built-screens-with-designs.md) instead. This file is kept only as the record of what was planned and decided on 2026-12-17; its steps and acceptance criteria below are **not** in scope here any more.
>
> | Here | Now in T-032 |
> |---|---|
> | 1. Tokens `--live-connected` / `--live-disconnected` | step 2 |
> | 2. Sidebar: flat variant, header text, active marker | step 3 |
> | 3. Header: brand line, breadcrumb, indicator | step 5 |
> | 4. Live-connection indicator | step 6 |
> | 5. Segmented controls (user menu and tablet header) | steps 7 and 8 |
> | 6. 403 page | step 9 |
> | 7. Keep T-021 behaviour and `data-test` hooks | step 13 |
> | 8. Tests (Vitest, Playwright, screenshots) | step 14 |
> | Acceptance criteria | acceptance criteria 4, 5, 6, 7 and 10 |


| | |
|---|---|
| Status | Merged into [T-032](T-032-align-built-screens-with-designs.md) (2026-12-19, decided with the user) — not built on its own; everything below is carried into T-032 |
| Type | Feature |
| Depends on | T-007 (the live-connection indicator reads the real-time connection) |
| Related | T-021 (built the shell and the 403 page), T-022 (logo in the sidebar header), T-026 (failed-backup banner in the shell), T-005 (theme toggle and language switch) |
| References | design-system.md DS-9, DS-18, DS-21, DS-25, DS-26, DS-27, DS-29, §5; PRD 03 D3-41; TDR-004, TDR-013, TDR-014, TDR-018; architecture.md §4 "Navigation", §6 |
| Design | [Full prototype: shell, sidebar, user menu, header](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) · [Not allowed (403)](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-SystemPages) — screen designs canvas, added 2026-12-17. **Every state:** [T-021 · T-031 · التنقل والإطار العام](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T021) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The app shell and the 403 page built in T-021 don't match their design (design-system.md DS-26, DS-29):

- The sidebar uses shadcn/ui's **inset** variant (`resources/js/components/app-sidebar.tsx`); the design uses the flat variant with a border, a header with «Misr Studio» and the subtitle «نظام بيانات الصور», and a 3 px `--brand` marker on the active item (DS-29).
- The top header (`resources/js/components/app-sidebar-header.tsx`) has no `--brand` line along its top and no live-connection indicator (DS-27, DS-29).
- In the user menu, the language switch and the light/dark/device choice are outline toggle groups (`language-switch.tsx`, `theme-toggle.tsx`); the design uses segmented controls (DS-29). The same controls sit in the tablet header (DS-9, `resources/js/layouts/tablet-layout.tsx`).
- The 403 page (`resources/js/pages/errors/forbidden.tsx`) is a heading and a button at the start of the page; the design is a centred empty state with a `Ban` icon (DS-29).

## WHY — why it matters, and why now

The screen designs come first: a built screen that doesn't match its design gets a new task (design-system.md DS-26, decided with the user on 2026-12-17). The shell frames every staff, owner and super-admin screen, so every feature task (T-008 – T-017, T-024 – T-026) is built inside it; aligning it keeps those screens looking like their designs. The live indicator was added to the specs on 2026-12-17 (DS-27) and needs the real-time connection from T-007, which is why this task depends on it.

## HOW — how we will solve it

### Scope (moved to T-032 — not built here)

In:
- Sidebar variant, sidebar header text, active-item marker (DS-29).
- Header: `--brand` top line, height, breadcrumb, live-connection indicator (DS-27, DS-29).
- Segmented style for the language switch and the theme choice, in the user menu and the tablet header (DS-29, DS-9, DS-21).
- The 403 page as a centred empty state, with and without the way back (DS-25, DS-29, PRD 03 D3-41).
- Tokens `--live-connected` / `--live-disconnected` (design-system.md §5).

Out:
- The logo in the sidebar header (T-022).
- The failed-backup banner (T-026).
- Menu items, groups, permissions and landing pages — unchanged from T-021 (DS-25, D3-41).

### Data changes

None.

### Steps (moved to T-032 — not built here)

1. **Tokens** (design-system.md §5, DS-27): add `--live-connected` (green-600) and `--live-disconnected` (amber-500) in `:root` and `.dark` with their `@theme inline` entries (design-system.md §1 compatibility rules).
2. **Sidebar** (DS-29, DS-18): switch to the flat sidebar variant with a border on its content side; header shows «Misr Studio» and the subtitle (hidden when collapsed), leaving the logo place for T-022; active item gets the `--sidebar-accent` background, `--primary` icon and a 3 px `--brand` marker on its start side; logical classes only.
3. **Header** (DS-29): 56 px, a 3 px `bg-brand` line along its top, collapse button, breadcrumb, and the live indicator at its end.
4. **Live-connection indicator** (DS-27, TDR-018): a small component that reads the Echo connection state from T-007's real-time setup and shows the green dot + «متصل — التحديث مباشر» when connected, the amber dot + «غير متصل — جاري إعادة الاتصال» otherwise; hidden at phone width; not in the tablet layout. Texts in `lang/ar` and `lang/en` (TDR-013).
5. **Segmented controls** (DS-29): restyle `LanguageSwitch` and `ThemeToggle` (one shared look, built from shadcn/ui ToggleGroup + Tailwind classes) as a `bg-muted` track with the chosen option as a raised `bg-background` pill, full width in the user menu; the tablet header uses the same components (DS-9, DS-21).
6. **403 page** (DS-25, DS-29): centred empty state — `Ban` icon in a 56 px rounded square with the soft brand fill (`brand-50` / `brand-950`, `--primary` text), title, message, primary button back to the landing page; no button when the user has no allowed screen (D3-41). Texts unchanged (`navigation.forbidden.*`).
7. Keep T-021's behaviour and `data-test` hooks, so its tests keep passing.
8. Tests (TDR-014): Vitest — live indicator shows both states from a mocked connection state, in Arabic and English; segmented controls keep their accessible names and selected state; 403 with and without the button. Playwright — screenshots of the shell (expanded, collapsed, phone width) and the 403 page in light / dark, RTL / LTR; the indicator shows "connected" once Reverb is up.

## Decisions taken while planning

- Keep the live-connection indicator; it depends on T-007 — decided with the user on 2026-12-17; recorded in design-system.md DS-27.
- Not connected: amber dot with «غير متصل — جاري إعادة الاتصال» / "Offline — reconnecting" — decided with the user on 2026-12-17; recorded in DS-27.
- The indicator is in the PC header only, hidden at phone width — decided with the user on 2026-12-17; recorded in DS-27.
- Shell and 403 in one task, login in another (T-030); the logo stays in T-022 — decided with the user on 2026-12-17.

## Open questions (answer before starting)

None.

## Acceptance criteria (moved to T-032 — not built here)

- [ ] ~~moved to T-032~~ Sidebar, header and user menu match the Main artboard in light / dark, RTL / LTR, expanded / collapsed / phone width.
- [ ] ~~moved to T-032~~ Live indicator shows connected / not connected with the DS-27 colours and texts, hidden at phone width, absent on the tablet — tested.
- [ ] ~~moved to T-032~~ Language switch and theme choice are segmented controls in the user menu and on the tablet header — tested.
- [ ] ~~moved to T-032~~ 403 page matches the SystemPages artboard, with and without the way back — tested.
- [ ] ~~moved to T-032~~ T-021's navigation behaviour and tests are unchanged and pass.
- [ ] ~~moved to T-032~~ Definition of Done (tasks/README.md) met.
