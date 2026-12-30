# T-042 — Customer Form: Title Height and Place of the Check Banner's Icon

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010, T-041 |
| Related | T-010 (built the form and the banner), T-014 (uses the same banner on the edit screen), T-040 and T-041 (earlier design differences on the same form) |
| References | PRD 01 D1-32, D1-36; design-system.md DS-11, DS-22, DS-26, DS-31, DS-34, DS-37, §4; TDR-014; architecture.md §6 |
| Design | [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Customer entry — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

The top of the customer form differs from its design in two places, found in the browser QA of WF-01 on 2026-12-30 (`main` @ `6fa13c3`):

| # | What | Built | Designed |
|---|---|---|---|
| 1 | Height of the title line on the tablet form («بيانات الصورة»), at every width | 46.7 px, so everything below it sits about 8 px lower | 39 px |
| 2 | The check banner's icon when the text takes two lines | Centred between the lines: 18 px below the top of the text on the tablet form, 14 px on the staff form | Beside the first line: 2 px below its top |

The second one shows at 390 px: on the tablet form in Arabic and in English, on the staff form in English. In Arabic the staff form's text fits on one line. The English text on the staff form was put in place of the Arabic in the browser to measure it.

**To reproduce:** log in as «عميل» and open `/entries/create` at 1024 px (1) and at 390 px (2).

**Causes:**
- 1: the title in `resources/js/pages/entries/create.tsx` has `leading-tight` followed by `text-[30px]` inside `cn()`. A text size replaces a line height written before it when the classes are merged, so `leading-tight` is dropped and the title takes the line height of the tablet layout.
- 2: `CheckBanner` (`resources/js/components/entries/check-banner.tsx`) has `items-center` and `[&>svg]:translate-y-0`, which replace the shared Alert's own `items-start` and 2 px.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26). Both differences are small and no data or function is affected: they are the two Minor findings (b1, b2) of that QA run.
- T-010 is Done, and the earlier QA runs of WF-01 didn't report them, so it is a new task. T-040 and T-041 fixed other parts of the same form.

The user asked on 2026-12-30 to plan both findings in one task, after the QA.

## HOW — how we will solve it

### Scope

In:
- The line height of the title on the tablet form.
- The place of the icon in the check banner, wherever the banner is used: tablet form, staff form, edit screen (PRD 01 D1-36).

Out:
- The title of the staff form and of the other screens: they keep their size and line height.
- The subtitle and the banner's text: 28 px lines, Tailwind's default (design-system.md §4), where the canvas draws 27 px. After the fix the banner starts 1 px lower than drawn at 1024 px, and 3 px lower at 390 px, where the header above the form is 2 px taller than drawn.
- The post-save message and the "not saved" alert: the design centres their icon (DS-37).
- The shared `Alert` component and the other alerts.

### Data changes

None.

### Steps

1. **Title** (DS-34): in `create.tsx`, the tablet title gets `text-[30px] leading-[1.3]`, with the line height after the size. Remove `leading-tight` from the shared classes: it has no effect today, so the staff title doesn't change.
2. **Banner icon** (DS-22): in `check-banner.tsx`, remove `items-center` and `[&>svg]:translate-y-0`, so the shared Alert's `items-start` and `translate-y-0.5` (2 px) apply.
3. Both were tried on the local site on 2026-12-30. Tablet form, Arabic and English, at 1024 and 390 px: title 39 px, icon 2 px below the top of the text. Staff form at the same widths: icon 2 px, title unchanged (32 px, and 28 px on a phone).
4. **Tests** (TDR-014), Playwright in `tests/e2e/entries.spec.ts`, because Vitest does no layout:
   - tablet form at 1024 and 390 px: the title is 39 px high;
   - tablet form at 390 px, in Arabic and in English: the banner's text takes two lines and its icon starts 2 px below the top of the first one;
   - staff form at 390 px in English: the same for the icon;
   - the existing Vitest and Playwright tests keep passing.
5. **Look at it in the browser** beside the T-010 board: every tablet state, the staff form at phone width, and the edit screen's phone state on the T-014 board.

## Decisions taken while planning

- Both findings go in one task — decided with the user on 2026-12-30.
- The app follows the design in both places (DS-26); recorded in design-system.md DS-22 (icon) and DS-34 (title).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] On the tablet form the title line is 39 px high at 1024 and 390 px — tested.
- [x] At 390 px the check banner's icon sits beside the first line of its text, on the tablet form in Arabic and English and on the staff form in English — tested.
- [x] With one line of text the icon is beside it, on the tablet, staff and edit screens; the staff title looks as before.
- [x] The post-save message and the "not saved" alert look as before (DS-37).
- [x] Definition of Done (tasks/README.md) met.
