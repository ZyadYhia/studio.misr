# T-034 — Match Tables, Fields and Badges to the Designs

| | |
|---|---|
| Status | Done |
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

In: the eight differences above, on the accounts, activity history and settings screens, and (added 2026-12-26 while building) the activity history's filters and details cards: 12 px corners, 20 px padding and a light shadow; the activity screen's 24 px between blocks (16 px on a phone); and 6 px between a badge's dot or icon and its text, as in the design. The field, select and badge are shared components (`components/ui/`), so 6, 7 and 8 also change every other screen that uses them (e.g. login and the dialogs).

Out:
- Font size of buttons and the size of dialog titles, as in T-033's scope.
- The 13 px table header text of the designs: not a Tailwind size; the built 12 px stays, as with the hint in DS-34 (5).
- Any change to texts, columns, order of columns, filters or behaviour.
- **(Added 2026-12-26, with the user.)** Differences found while building and left for a later task (DS-26): on the accounts screen, the rows' missing hover colour and their 10 px instead of 12 px vertical padding; in the activity table, the photo numbers' border and normal weight (design: no border, semi-bold); on the settings screen, the red style of the "last prefix" alert (design: the soft red of the failed-backup colours). On the accounts screen, 20 px instead of 24 px (16 px on a phone) between blocks. **(Added 2026-12-26 after the review, with the user.)** On the accounts screen, the initials' weight (600, design: 700) and their colour in dark (`--primary`, design: the lighter `#FC6B5E`); on the settings screen, the "no default prefix" alert (pale amber with a border, design: the duplicate-photo-number colours without a border) and 24 px instead of 16 px between blocks on a phone; on the activity screen, 24 px instead of 16 px between the details card's columns, and the one-customer filter chip (30 px high, 14 px text and a faint border, design: 32 px, 13 px and a solid `--brand` border; in dark its text is `--primary`, design: `#FC6B5E`); the `IMG_` and `hossam` placeholders in the monospace font (design: the normal font). On every screen, dialogs in the middle of the screen with 10 px corners and the page's background in dark (design: near the top, 14 px, `--card`).

### Data changes

None.

### Steps

1. **Tables (1 – 3, DS-35 (1)):** in `pages/accounts/index.tsx` and `pages/activity/activity-table.tsx`, the table's box gets `rounded-xl bg-card`; remove `bg-muted/50` from the activity table's header.
2. **Accounts on a phone (4, DS-35 (6)):** in `AccountRow` (`pages/accounts/index.tsx`), replace the two-column phone grid with a wrapping row: the name cell takes the full width, then username, role and status, then the actions on a full-width line, at its end side (side added 2026-12-26 after the review: the T008 phone frame shows them there). Spacing as the T008 phone frame: 12 px / 14 px padding, 14 px between items, 6 px between lines. Logical classes only. A long role name still wraps inside the row (DS-34). From `md` up nothing changes.
3. **Prefixes card title (5, DS-35 (5)):** `text-lg` in `pages/settings/photo-number-prefixes/index.tsx`.
4. **Select text (6, DS-35 (3)):** `text-control` instead of `text-sm` on the trigger in `components/ui/select.tsx`.
5. **Fields in dark (7, DS-35 (2)):** `dark:bg-input/40` in `components/ui/input.tsx` and on the trigger in `components/ui/select.tsx`.
6. **Badge (8, DS-35 (4)):** in `components/ui/badge.tsx`, a 24 px minimum height, ~~`rounded-full`~~ `rounded-xl` (changed 2026-12-26, see the decisions), `px-2.5`, `font-semibold`. The badge colours don't change (DS-13, DS-33). Use a minimum height, not a fixed one, so a long role name can wrap. The «الافتراضية» badge on the settings screen is written by hand in `pages/settings/photo-number-prefixes/prefix-row.tsx` (`px-2 py-0.5 font-medium`): give it the same size and weight (changed 2026-12-26 after the review: it uses the shared `Badge`, so it can't drift again).
6b. **Activity cards (added 2026-12-26, DS-35 (7)):** the filters card (`pages/activity/filters.tsx`) and the details card (`pages/activity/activity-details.tsx`) get `rounded-xl shadow-xs` and 20 px padding; the details card's header 16 px / 20 px. The screen's blocks (`pages/activity/index.tsx`) are 24 px apart, 16 px on a phone, and a badge's dot or icon is 6 px from its text (`gap-1.5`; DS-35 (4), (7)).
7. **Tests** (TDR-014):
   - Playwright (`accounts.spec.ts`): at 390 px, the username, role and status of an account are on one line under the name, and the actions are at the end side.
   - The existing Vitest and Playwright tests keep passing. Colours and sizes aren't tested by class name; they are checked in step 8.
8. **Look at every state** of the T008, T009 and T016 boards beside the built screen: Arabic and English, light and dark, 1280 px and 390 px (DoD 8). Look also at login, the roles screen and the account dialogs, which share the changed components.

## Decisions taken while planning

Decided with the user on 2026-12-22, recorded in DS-35:

- The differences found while measuring (2, 3, 7, 8) are fixed in this task too, together with the first ones (1, 4, 5, 6).

**Decided while building (2026-12-26, with the user):**

- **Badge corners** (step 6): 12 px (`rounded-xl`) instead of `rounded-full`. On a 24 px badge it is the same pill; with `rounded-full` a wrapped 255-character role name became an oval whose curved ends cut letters off (DS-34). Recorded in DS-35 (4).
- **Activity cards** (step 6b): added to the scope, so they match the table's 12 px corners beside them. Recorded in DS-35 (7). The other differences found are listed under "Out".
- **Two spacings** (step 6b), found in the final design check: between a badge's dot or icon and its text, and between the activity screen's blocks. Fixed here; the dialogs' look is left for a later task, because it changes every screen. Recorded in DS-35 (4) and (7).

**Decided after the review (2026-12-26, with the user):**

- **Actions of an account on a phone** (step 2): at the end side of their line, as the T008 phone frame shows. Recorded in DS-35 (6).
- **Other small differences** the review found are listed under "Out", for a later task.

**Decided in the second review (2026-12-27), after T-011 was merged:**

- **Waiting for photo number** (T-011) uses the same Select, field and Badge, so it now has the DS-35 look too; checked in light and dark, at 1280 px and 390 px. DS-40 said it would wait for this task, and is updated. Its count badge no longer sets its own 6 px gap: the shared Badge has it.

**Found while building (2026-12-26), no rule changed:**

- **Role choice in the account dialogs** (step 4): with 16 px text it grew to 42 px, so its vertical padding is now 6 px (`py-1.5`) and it stays 40 px high (DS-11), and still grows with a long role name (DS-34).
- **Local database for the Playwright run:** it already had the migration of the unmerged T-036, which `main`'s code can't save an entry with. It was rolled back for the run and applied again after it.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] In dark, the accounts and activity tables, with their header rows, have the card background; both have 12 px corners in light and dark.
- [x] At 390 px, an account's username, role and status are next to each other from the start side, under the name, and the actions at the end side of the next line, in Arabic and English — tested.
- [x] An account with a one-word role name of 255 characters still shows it inside the row at 390 px and 1280 px (DS-34).
- [x] The prefixes card title is 18 px, and select text is 16 px on PC.
- [x] In dark, text fields and selects have the same background, as in the designs.
- [x] Badges are 24 px high pills with weight 600.
- [x] The activity history's filters and details cards have 12 px corners, 20 px padding and a light shadow, the screen's blocks are 24 px apart (16 px on a phone), and a badge's dot or icon is 6 px from its text (added 2026-12-26).
- [x] Every state of the T008, T009 and T016 boards matches its frame, except the parts listed under "Out".
- [x] Definition of Done (tasks/README.md) met.
