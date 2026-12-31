# T-044 — Staff Form: Banner Text Size and the Border of an Unchosen Prefix

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010, T-014, T-043 |
| Related | T-010 (built the check banner and the photo number field), T-011 (add photo numbers dialog, same field), T-014 (edit screen, same banner and field), T-042 (the banner's icon), T-043 (the banner's letter spacing) |
| References | PRD 01 D1-32, D1-36; PRD 02 D2-39, D2-49; design-system.md DS-11, DS-22, DS-26, DS-30, DS-31, DS-46, §4; TDR-004; TDR-014; architecture.md §6 |
| Design | [Customer form — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) · [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) · [T-014](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

The staff customer form differs from its design in two places. Both were found in the browser QA of WF-02 on 2026-12-30 (`main` @ `ec1f6ef`, findings b1 and b2):

| # | What | Built | Designed |
|---|---|---|---|
| 1 | Text of the check banner «برجاء التأكد من صحة البيانات المدخلة» on the staff PC | 16 px, 24 px lines | 14 px, 21 px lines |
| 2 | A number is typed and no prefix is chosen | Red border on the prefix list and on the number | Red border on the number only |

Effect of 1: at 390 px in English the banner's first line ends with "the data you" instead of "the data you entered", and the banner is 74 px high instead of 68 px.

**To reproduce:** log in as staff and open `/entries/create`.
- 1: look at the banner on the PC, then at 390 px in English.
- 2: with no default prefix, type `0482` in the photo number.

**Causes:**
- 1: `CheckBanner` (`resources/js/components/entries/check-banner.tsx`) has `text-control`, which is 16 px on the PC and 18 px on the tablet. The staff form and the edit screen both use it.
- 2: `PhotoNumberField` (`resources/js/components/photo-number-field.tsx`) sets `aria-invalid` on the prefix list, and the shared `SelectTrigger` draws a red border for it. The canvas marks the list invalid too, but draws no red on it.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26). Both differences are small; no data or rule is affected. They are the two Minor findings of that QA run, and the reason none of its seven design states matches exactly.
- For 1 the documents didn't agree: the canvas draws 14 px, while §4 gives 16 px as the PC base text and DS-22 named no size for the PC. The user decided on 2026-12-30: 14 px, as drawn.
- T-042 and T-043 fixed the banner's icon and its letter spacing. Neither compared its text size on the staff form, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The text size of the check banner on the staff PC form and the edit screen, at PC and phone width.
- The border of the prefix list when it is marked invalid, everywhere the photo number field is used: staff form, edit screen, add photo numbers dialog (DS-30).

Out:
- The check banner on the tablet: it stays 18 px (DS-11, DS-22).
- The form's other alerts: the saved and "not saved" messages keep the control text size (DS-37).
- The text of the PC buttons: 16 px by DS-11 and §4, drawn 14 px.
- When a prefix is asked for, the text «اختار البادئة» and the blocked save (PRD 02 D2-49): they are right.

### Data changes

None.

### Steps

1. **Banner** (DS-22): in `check-banner.tsx`, replace `text-control` with `text-sm`, and keep the control size on the tablet (`[.size-tablet_&]:text-control`, like the padding classes already there). The icon stays 20 px.
2. **Prefix list** (DS-30): in `photo-number-field.tsx`, the prefix `SelectTrigger` keeps the normal border colour when invalid (`aria-invalid:border-input`), in light and dark. `aria-invalid` stays on it for screen readers. The shared `components/ui/select.tsx` doesn't change.
3. Step 1 was tried in the browser on 2026-12-30: at 390 px in English the first line ends with "entered", as drawn. The banner is 46 px high on the PC and 66 px on the phone, 2 px less than drawn, because Tailwind's line for 14 px text is 20 px (§4) and the canvas draws 21 px. Step 2 was tried while building, in light and dark.
4. **Tests** (TDR-014), Playwright, because Vitest does no layout, in `tests/e2e/entries.spec.ts`:
   - on the staff form the banner's text is 14 px, and at 390 px in English its first line is "Please make sure the data you entered";
   - on the tablet form it stays 18 px, and its first line stays "Please make sure the data" (the DS-46 test);
   - on the staff form with no prefix chosen, the number has the red border, the prefix list has the normal one, and the list still has `aria-invalid="true"`. The test must not change the studio's default prefix for other tests;
   - the existing tests keep passing.
5. **Look at it in the browser** beside the designs: the staff states of the T-010 board and the states of the T-014 board that show the banner or the photo number field, in light and dark, and every tablet state of the T-010 board, which must not change.

## Decisions taken while planning

- The check banner's text is 14 px on the PC, as drawn — decided with the user on 2026-12-30; recorded in design-system.md DS-22.
- With no prefix chosen, only the number has the red border, as drawn — decided with the user on 2026-12-30; recorded in design-system.md DS-30.
- Both differences are fixed in one task — decided with the user on 2026-12-30.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] The check banner's text is 14 px on the staff form and the edit screen, and 18 px on the tablet form — tested.
- [x] On the staff form at 390 px in English, the banner's first line ends with "entered", as drawn — tested.
- [x] With no prefix chosen, the number has the red border and the prefix list doesn't, and the list is still marked invalid for screen readers — tested.
- [x] The staff states of the T-010 board match their designs, and its tablet states are unchanged.
- [x] Definition of Done (tasks/README.md) met.
