# T-052 — The Whole-List Buttons Sit Side by Side on a Phone

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-012 |
| Related | T-012 (built the two buttons), T-041 (another control that didn't fit at 390 px), T-044 (left the PC buttons' 16 px text as it is) |
| References | PRD 02 D2-51; design-system.md DS-11, DS-26, DS-31, DS-38, §4; TDR-004; TDR-014; architecture.md §6 |
| Design | [Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) — screen designs canvas. **Every state:** [T-025 · حالة الطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T025), frame «عرض الموبايل» — screens by task. **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

On «جاهز للطباعة» at 390 px, once a row is marked printed, the two whole-list buttons (PRD 02 D2-51) are one under the other. The design draws them side by side. Found in the browser QA of WF-04 on 2027-01-02 (`main` @ `4292722`, finding b1, state DC-20), 3 of 3 times.

| | Built | Designed |
|---|---|---|
| «رجوع الكل لـ «لم تُطبع»» | 197 px wide, 16 px text | 187 px wide, 14 px text |
| «تمت طباعة الكل» | 155 px wide, 16 px text, on a second line | 152 px wide, 14 px text, on the same line |
| Both, with the 8 px between them | 360 px | 347 px |

The page has 358 px, so the second button drops and everything under it starts 48 px lower. At 393 px and 412 px they fit.

**To reproduce:** log in as staff, open «جاهز للطباعة» at 390 px in Arabic, and press «تمت الطباعة» on a row.

**Cause:** the shared `Button` has 16 px text (`text-control`, DS-11), and the row of buttons in `resources/js/pages/entries/ready/index.tsx` wraps (`flex flex-wrap gap-2`).

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26). The difference is small: both buttons work, and no data or rule is affected. It is one of the two findings that keep WF-04 from passing with no finding.
- The documents didn't agree: the frame draws 14 px, while DS-11 gives 16 px. The user decided on 2027-01-02: 14 px for these two buttons at phone width.
- T-012 is Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The text size of the two whole-list buttons at phone width, in both languages, light and dark.

Out:
- The same buttons on the PC, and the buttons inside the confirmation: they stay 16 px (DS-11).
- Every other button, and the shared `Button`.
- The long message's width (T-053).

### Data changes

None.

### Steps

1. In `resources/js/pages/entries/ready/index.tsx`, give both buttons 14 px text at phone width: `max-md:text-sm`, the breakpoint the list's phone layout already uses in `ready-table.tsx`. Their height (40 px), padding and icons don't change.
2. Keep `flex-wrap`: where both don't fit on one line, they still wrap under the title (DS-38). That covers narrower phones and longer English texts, which no frame draws.
3. **Tests** (TDR-014), Playwright, because Vitest does no layout, in `tests/e2e/ready.spec.ts`:
   - at 390 px and at 375 px in Arabic, with a printed row shown, both buttons have the same top, and the page doesn't scroll sideways;
   - at 1280 px their text stays 16 px.
4. **Look at it in the browser** beside the frames «عرض الموبايل» of the T-025 and T-012 boards, and check English at 390 px: no text is cut and the page doesn't scroll sideways.

## Decisions taken while planning

- The two buttons have 14 px text at phone width, as drawn, instead of less padding or a changed design — decided with the user on 2027-01-02; recorded in design-system.md DS-11, DS-38.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] At 390 px and 375 px in Arabic, with a printed row shown, the two buttons are on one line, as drawn — tested.
- [ ] On the PC the two buttons keep their 16 px text — tested.
- [ ] In English at 390 px no text is cut and the page doesn't scroll sideways.
- [ ] Definition of Done (tasks/README.md) met.
