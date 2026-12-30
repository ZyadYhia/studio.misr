# T-041 — The Caption Choice Fits Its Card on a Narrow Screen

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010, T-040 |
| Related | T-010 (built the caption choice), T-040 (moved the tablet's text size and padding into the shared `SegmentedItem`), T-032 (built the segmented control) |
| References | PRD 01 D1-9; design-system.md DS-11, DS-26, DS-29, DS-31, DS-45; TDR-014; architecture.md §6 |
| Design | [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Customer entry — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task, the last three frames («عرض الموبايل: صورتين», «English: صورتين», «فورم الموظف: صورتين»). **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). Approved by the user on 2026-12-29. |

## WHAT — the problem

With 2 or more photos, the customer form asks whether the photos share one caption (PRD 01 D1-9): «نفس الكلام لكل الصور» / «كلام مختلف لكل صورة» ("Same text for all photos" / "Different text per photo"). On a narrow screen the two options are wider than their card. Measured on the local site on 2026-12-29, with T-040's changes:

| Form | Language | At 390 px |
|---|---|---|
| Customer form («عميل») | English | The second option is cut off and the page scrolls sideways by 91 px |
| Customer form («عميل») | Arabic | The second option leaves the card and the page scrolls sideways by 14 px |
| Staff form | English | The options stick out of their track by 75 px; the page doesn't scroll |
| Staff form | Arabic | The options stick out of their track by 7 px; the page doesn't scroll |

On the customer form the page still scrolls at 480 px in English (by 1 px), and no longer at 520 px. The English text on the staff form was put in place of the Arabic in the browser to measure it.

**What should happen:** the options stay inside the card, readable and easy to press, and the page doesn't scroll sideways (DS-45).

**To reproduce:** log in as «عميل», open `/entries/create` at 390 px width, switch to English, and set 2 photos.

**Cause:** each `SegmentedItem` (`resources/js/components/segmented-control.tsx`) has `min-w-fit` and `whitespace-nowrap`, so it is never narrower than its text, and `SegmentedControl` is one row of a fixed height (`h-control`) that can't wrap.

## WHY — why it matters, and why now

- The customer can't read the second option without scrolling the page sideways, and the choice decides how many captions they type (PRD 01 D1-9).
- It was found on 2026-12-29 while reviewing T-040. It existed before T-040: the caption choice already had the tablet's 16 px text and padding. T-010 is Done and the designs didn't draw this state, so it is a new task.
- It comes after T-040 (Done, merged on 2026-12-29), which changed the same two files.

## HOW — how we will solve it

### Scope

In:
- The caption choice in `photo-count.tsx`, on the customer form and on the staff form.

Out:
- The other segmented controls (language, theme, login method, account form): they keep their look.
- The texts of the options, and what each option does (PRD 01 D1-9).
- Wide screens: side by side, exactly as now.
- At 320 px the page scrolls by 5 px even when the options are stacked, so this control isn't the cause. Not part of this task.

### Data changes

None.

### Steps

1. In `resources/js/pages/entries/photo-count.tsx`, let the options wrap when they don't fit:
   - on the `SegmentedControl`: `h-auto flex-wrap`, in place of its fixed height;
   - on each `SegmentedItem`: a height of its own, the control height less the track's 4 px padding above and below (`h-[calc(var(--control-height)-var(--spacing)*2)]`), in place of `h-full`, which has nothing to fill once the track's height is automatic.

   `flex-1` and `min-w-fit` already on the items then put them side by side when both texts fit, and one under the other at full width when they don't. No breakpoint is needed. These styles were tried on the local site on both forms, in both languages, from 360 to 1024 px: no overflow, and the wide look keeps its height (52 px on the tablet, 40 px on the PC).
2. The shared `segmented-control.tsx` doesn't change.
3. Tests (TDR-014), Playwright in `tests/e2e/entries.spec.ts`, because Vitest does no layout:
   - customer form at 390 px with 2 photos, in Arabic and in English: the second option is under the first, both are inside the card, and the page doesn't scroll sideways;
   - staff form at 390 px with 2 photos: the same;
   - customer form at 1024 px: the options are side by side and the control is 52 px high;
   - the existing Vitest and Playwright tests keep passing.
4. Look at it in the browser beside the T-010 board: the three new frames, and dark.

## Decisions taken while planning

Decided with the user on 2026-12-29:

- When the options don't fit, they are stacked, one under the other, rather than wrapping their text onto two lines — recorded in design-system.md DS-45.
- The staff form is fixed in the same task, because it uses the same control — recorded in DS-45.
- The design was made before the task: the control in the three canvases, and three phone frames with 2 photos on the T-010 board and on the customer entry board. The user approved it on 2026-12-29.

**While building (2026-12-30, to match the T-010 board, DS-26):** the stacked options sit right under each other, with no gap between them (`gap-y-0` on the `SegmentedControl`), so the track is 96 px high on the tablet and 72 px on the PC, as drawn. Side by side, the 4 px between them stays.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] At 390 px with 2 photos, in Arabic and in English, the customer form shows the two options one under the other, each on one line inside the card, and the page doesn't scroll sideways — tested. *Proof:* `entries.spec.ts` "the caption options sit one under the other at phone width", for the tablet in ar and en.
- [x] The staff form does the same at 390 px — tested. *Proof:* `entries.spec.ts` "the caption options sit one under the other at phone width", for the staff in ar and en.
- [x] On a wide screen the options are side by side with the same height as before — tested. *Proof:* `entries.spec.ts` "the caption options stay side by side on a wide screen", 52 px for the tablet and 40 px for the staff.
- [x] Both options can still be picked, and the picked one is marked — tested. *Proof:* `entries.spec.ts` "the caption options sit one under the other at phone width", which picks each option in turn.
- [x] The other segmented controls look as before. *Proof:* `segmented-control.tsx` is unchanged; `entries.spec.ts` "the language and theme switches have the tablet size" and "the switches in the PC user menu keep the PC size".
- [x] Definition of Done (tasks/README.md) met. *Proof:* every part of `composer check`, `npm run build` and `npm run test:e2e` pass; the three T-041 frames of the T-010 board compared with the built screen, and dark.
