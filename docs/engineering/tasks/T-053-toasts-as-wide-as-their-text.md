# T-053 — A Toast Is as Wide as Its Text

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-011, T-012, T-025 |
| Related | T-011 (built the toast), T-012 (the message with the number skipped), T-025 (warning and error toasts), T-013 (copy toasts) |
| References | PRD 02 D2-51, D2-55, D2-56; design-system.md DS-15, DS-26, DS-31, DS-38, DS-40; TDR-004; TDR-014; architecture.md §6 |
| Design | [Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) — screen designs canvas. **Every state:** [T-012 · جاهز للطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T012), frame «مستخدم تاني غيّر عميل في نفس اللحظة» — screens by task. **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

After «تمت طباعة الكل», when someone else changed one of the customers, the message is «تم تعليم 5 عملاء «تمت الطباعة». عميل واحد اتغيّر من مستخدم تاني، فما اتغيّرش هنا.» (PRD 02 D2-51). The app shows it on three lines, the last with one word. The design draws it on one. Found in the browser QA of WF-04 on 2027-01-02 (`main` @ `4292722`, finding b2, state DC-08), 3 of 3 times.

| At 1280 px | Built | Designed |
|---|---|---|
| That message | 356 × 86 px, 3 lines | 589 × 58 px, 1 line |
| A short one, «تم تعليم 6 عملاء «تمت الطباعة»» | 289 × 58 px | 289 × 58 px |

**To reproduce:** two staff open the same day, B cut off from live updates. A marks one customer printed; B presses «تمت طباعة الكل» and confirms.

**Cause:** Sonner's list of toasts is 356 px wide by default (`--width`), and a toast can't be wider than its list. `resources/js/components/ui/sonner.tsx` sets no width. The canvas gives a toast no fixed width, only `max-width: calc(100% - 40px)`.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26), and this message matters: it tells staff that a customer was skipped. It is one of the two findings that keep WF-04 from passing with no finding.
- The documents named no width for a toast (DS-40). The user decided on 2027-01-02 that the drawn rule holds for every toast, not for this message only.
- T-011, T-012 and T-025 are Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The greatest width of every toast on a screen wider than 600 px, in both languages, light and dark.

Out:
- Screens up to 600 px wide: Sonner has its own full-width layout there, and no frame draws a toast on a phone.
- The texts, place, colours, icons, close button and time of the toasts (DS-40).
- The whole-list buttons on a phone (T-052).

### Data changes

None.

### Steps

1. In `resources/js/components/ui/sonner.tsx`, set the list's `--width` to the screen's width less 20 px on each side (~~`calc(100vw - 40px)`~~ **changed while building (2027-01-02):** `calc(100% - 40px)`, as the canvas writes it; `100vw` also counts a visible scrollbar, which would leave less than 20 px beside it; the same 20 px as `offset`). It is the shared component, so no screen sets a width for itself. A toast keeps the width of its text, because the app's toasts are `unstyled`; only the limit moves.
2. Check that the wider list doesn't get in the way: with a short toast showing, the controls beside it on the same line can still be pressed.
3. **Tests** (TDR-014):
   - Playwright, because Vitest does no layout, in `tests/e2e/ready.spec.ts`: at 1280 px the message with one customer skipped is on one line and ends 20 px from the screen's edge on its own side; a short message is no wider than its text; at ~~700~~ 601 px (changed while building: at 700 px it still fits on one line) the long message wraps, with 20 px on each side;
   - the existing toast tests (`resources/js/components/__tests__/toaster.test.tsx`) keep passing.
4. **Look at it in the browser** beside the frames that show a toast on the T-012, T-025, T-011 and T-013 boards, in Arabic (left) and English (right), light and dark, and at 390 px, which must not change.

## Decisions taken while planning

- Every toast is as wide as its text, up to the screen's width less 20 px on each side, instead of only the message with the number skipped — decided with the user on 2027-01-02; recorded in design-system.md DS-40.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] At 1280 px the message with one customer skipped is on one line, as drawn — tested.
- [x] A short toast keeps the width of its text and its place — tested.
- [x] A toast longer than the screen wraps and stays 20 px from both edges — tested.
- [x] Controls beside a toast can still be pressed while it shows — tested.
- [x] Toasts on a phone are unchanged.
- [x] Definition of Done (tasks/README.md) met.
