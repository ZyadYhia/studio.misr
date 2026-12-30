# T-043 — Letter Spacing of Alert Text

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010, T-042 |
| Related | T-010 (built the check banner), T-042 (the banner's icon; left the shared Alert as it was), T-032 (login alerts), T-009, T-014, T-017, T-024 (screens that show an alert) |
| References | PRD 01 D1-32; design-system.md DS-22, DS-26, DS-28, DS-31, DS-37, DS-46, §4; TDR-004; TDR-014; architecture.md §6 |
| Design | [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Login](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Login) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

The text of the check banner has its letters closer together than its design. Found in the browser QA of WF-01 on 2026-12-30 (`main` @ `0f383a4`, finding b1):

| | Built | Designed |
|---|---|---|
| Letter spacing on the tablet form | -0.45 px | normal |
| First line at 390 px in English | "Please make sure the data you" | "Please make sure the data" |

**To reproduce:** log in as «عميل», open `/entries/create` at 390 px and choose English.

**Cause:** the shared `AlertTitle` (`resources/js/components/ui/alert.tsx`) has shadcn/ui's `tracking-tight`. Every alert that uses it gets the same spacing:

| Where | File |
|---|---|
| Check banner: tablet form, staff form, edit screen | `components/entries/check-banner.tsx` |
| Saved and "not saved" messages of the forms | `components/entries/form-alerts.tsx` |
| Login: wrong details, locked account | `pages/auth/login.tsx` |
| Add photo numbers dialog | `pages/entries/waiting/add-numbers-dialog.tsx` |
| Printed photos dialog | `components/entries/printed-photos-dialog.tsx` |
| Whole list dialog | `pages/entries/ready/whole-list-dialog.tsx` |
| Edit screen: changed by someone else | `pages/entries/edit/index.tsx` |
| Photo number prefixes | `pages/settings/photo-number-prefixes/index.tsx` |
| Fixed role note | `pages/roles/permissions-card.tsx` |
| My account: staff note | `pages/account/edit.tsx` |

The designs of these screens set no letter spacing on their alerts.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26). The difference is small and no data or function is affected: it is the one Minor finding of that QA run.
- T-042 fixed the banner's icon and left the shared Alert out of its scope, so this is a new task.

The user asked on 2026-12-30 to plan the fix, after the QA.

## HOW — how we will solve it

### Scope

In:
- The letter spacing of `AlertTitle`, and so of every alert in the table above.

Out:
- The size, weight, line height, colours and icons of the alerts.
- Other uses of letter spacing (the shortcut text in `dropdown-menu.tsx`).

Seen while building (2026-12-30), there before this task and not changed by it, because weight and colours are out:
- Login, account locked: the text is medium weight and drawn regular, so at PC width its first line ends one word earlier than drawn. The number of lines is the same.
- Login, wrong details, and the last-prefix alert: white with a red border, drawn with a light red fill and no border.
- No default prefix: a lighter yellow with a border, drawn in a stronger yellow without one.

### Data changes

None.

### Steps

1. In `resources/js/components/ui/alert.tsx`, remove `tracking-tight` from `AlertTitle` (DS-46). The component is copied into the repo and owned by the project (TDR-004). No screen gets a class of its own for this.
2. Tried in the browser on 2026-12-30, on the tablet form at 390 px in English: with normal spacing the first line ends with "data", as drawn. The other alerts were not tried.
3. **Tests** (TDR-014), Playwright, because Vitest does no layout:
   - `tests/e2e/entries.spec.ts`: on the tablet form at 390 px in English, the banner's first line is "Please make sure the data";
   - on the login page, the wrong-details alert has normal letter spacing (an alert outside the forms);
   - the existing Vitest and Playwright tests keep passing.
4. **Look at it in the browser** beside the designs: every tablet state on the T-010 board, and each alert in the table above that a board draws, on PC and at phone width where the board has it. Check that no text is cut or takes a line more than drawn.

## Decisions taken while planning

- The fix goes in the shared `AlertTitle`, for every alert, not in the check banner alone — decided with the user on 2026-12-30; recorded in design-system.md DS-46.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] On the tablet form at 390 px in English, the check banner's first line ends with "data", as drawn — tested.
- [x] Every alert's text has normal letter spacing — tested on the check banner and the login alert.
- [x] The alerts on the other screens match their designs: no text cut, no extra line.
- [x] Definition of Done (tasks/README.md) met.
