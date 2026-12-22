# T-034 — Match Tables, Fields and Badges to the Designs

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-008, T-009, T-016, T-033 |
| Related | T-032 and T-033 (earlier tasks that made built screens match their designs) |
| References | design-system.md §4, DS-11, DS-26, DS-31, DS-33, DS-34, DS-35; TDR-004, TDR-013, TDR-014; architecture.md §6 |
| Design | [Accounts](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Accounts) · [Activity history](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Activity) · [Settings](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Settings) — screen designs canvas. **Every state:** [T-008 · الحسابات](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T008) · [T-009 · الإعدادات: بادئات رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T009) · [T-016 · سجل النشاط](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T016) — screens by task. **In the workflow:** [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) · [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow. The designs exist already and don't change: this task makes the built screens match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

The accounts, activity history and settings screens differ from their designs. Found in the browser QA of T-033 (outside its scope) and measured on 2026-12-22 on the local site (`main` @ `70613bd`) beside the T008, T009 and T016 frames:

| # | Where | Built | Design |
|---|---|---|---|
| 1 | Accounts and activity tables, dark | No background of their own, so the rows have the page's colour | `--card` background |
| 2 | Activity table's header row, light and dark | `bg-muted/50` tint | `--card`, no tint |
| 3 | Both tables' corners | 8 px (`rounded-lg`) | 12 px |
| 4 | Accounts, phone width | Role beside the name and status beside the username, both at the end side | Name on its own line; username, role and status next to each other from the start side |
| 5 | «بادئات رقم الصورة» card title | 16 px | 18 px |
| 6 | Select text, e.g. the activity filters | 14 px | 16 px, as DS-11 and §4 already say |
| 7 | Text field and select background, dark | Text field: none. Select: `--input` at 30% | `--input` at 40% |
| 8 | Badges (role, account status, action; the settings screen's «الافتراضية» badge has the same weight and padding) | 22 px high, weight 500, 6 px corners, 8 px side padding | 24 px high, weight 600, fully rounded, 10 px side padding |

## WHY — why it matters, and why now

- A built screen that doesn't match its design gets a new task (DS-26).
- In dark, the tables don't stand out from the page the way the cards on the other screens do.
- T-032 aligned the screens that existed on 2026-12-19, and T-033 fixed only the T-017 QA findings. These differences were left outside both.
- The screens still to be built (T-010 – T-015) use the same fields and selects.

The user asked for this task on 2026-12-22, after T-033 was merged.

## HOW — how we will solve it

### Scope

In: the eight differences above, on the accounts, activity history and settings screens. The field, select and badge are shared components (`components/ui/`), so 6, 7 and 8 also change every other screen that uses them (e.g. login and the dialogs).

Out:
- Font size of buttons and the size of dialog titles, as in T-033's scope.
- The 13 px table header text of the designs: not a Tailwind size; the built 12 px stays, as with the hint in DS-34 (5).
- Any change to texts, columns, order of columns, filters or behaviour.

### Data changes

None.

### Steps

1. **Tables (1 – 3, DS-35 (1)):** in `pages/accounts/index.tsx` and `pages/activity/activity-table.tsx`, the table's box gets `rounded-xl bg-card`; remove `bg-muted/50` from the activity table's header.
2. **Accounts on a phone (4, DS-35 (6)):** in `AccountRow` (`pages/accounts/index.tsx`), replace the two-column phone grid with a wrapping row: the name cell takes the full width, then username, role and status, then the actions on a full-width line. Spacing as the T008 phone frame: 12 px / 14 px padding, 14 px between items, 6 px between lines. Logical classes only. A long role name still wraps inside the row (DS-34). From `md` up nothing changes.
3. **Prefixes card title (5, DS-35 (5)):** `text-lg` in `pages/settings/photo-number-prefixes/index.tsx`.
4. **Select text (6, DS-35 (3)):** `text-control` instead of `text-sm` on the trigger in `components/ui/select.tsx`.
5. **Fields in dark (7, DS-35 (2)):** `dark:bg-input/40` in `components/ui/input.tsx` and on the trigger in `components/ui/select.tsx`.
6. **Badge (8, DS-35 (4)):** in `components/ui/badge.tsx`, a 24 px minimum height, `rounded-full`, `px-2.5`, `font-semibold`. The badge colours don't change (DS-13, DS-33). Use a minimum height, not a fixed one, so a long role name can wrap. The «الافتراضية» badge on the settings screen is written by hand in `pages/settings/photo-number-prefixes/prefix-row.tsx` (`px-2 py-0.5 font-medium`): give it the same size and weight.
7. **Tests** (TDR-014):
   - Playwright (`accounts.spec.ts`): at 390 px, the username, role and status of an account are on one line under the name.
   - The existing Vitest and Playwright tests keep passing. Colours and sizes aren't tested by class name; they are checked in step 8.
8. **Look at every state** of the T008, T009 and T016 boards beside the built screen: Arabic and English, light and dark, 1280 px and 390 px (DoD 8). Look also at login, the roles screen and the account dialogs, which share the changed components.

## Decisions taken while planning

Decided with the user on 2026-12-22, recorded in DS-35:

- The differences found while measuring (2, 3, 7, 8) are fixed in this task too, together with the first ones (1, 4, 5, 6).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] In dark, the accounts and activity tables, with their header rows, have the card background; both have 12 px corners in light and dark.
- [ ] At 390 px, an account's username, role and status are next to each other from the start side, under the name, in Arabic and English — tested.
- [ ] An account with a one-word role name of 255 characters still shows it inside the row at 390 px and 1280 px (DS-34).
- [ ] The prefixes card title is 18 px, and select text is 16 px on PC.
- [ ] In dark, text fields and selects have the same background, as in the designs.
- [ ] Badges are 24 px high pills with weight 600.
- [ ] Every state of the T008, T009 and T016 boards matches its frame, except the parts listed under "Out".
- [ ] Definition of Done (tasks/README.md) met.
