# T-039 — One Place and Shade for Every Dialog

| | |
|---|---|
| Status | Done |
| Type | Business case |
| Depends on | T-008, T-009, T-010, T-011, T-017, T-025, T-038 |
| Related | T-008, T-009, T-017 (accounts, prefix and role dialogs), T-010 (review dialog), T-011 and T-025 (the two dialogs that opened 72 px from the top), T-012, T-014 (their dialogs use the same shared components), T-038 (how the review dialog closes) |
| References | PRD 01 D1-33 – D1-36; PRD 02 D2-53, D2-54; design-system.md DS-23, DS-26, DS-31, DS-39, DS-40, DS-41, §5 "Dialog shade"; TDR-004, TDR-013, TDR-014; architecture.md §6 |
| Design | Every board with a dialog, in the three canvases: [screen designs](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV) (Tablet, Waiting, Ready, Search, Settings, Accounts, Roles). **Every state:** [screens by task](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc), boards T-008, T-009, T-010, T-011, T-012, T-013, T-014, T-017, T-025. **In the workflow:** [screens by workflow](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv). The designs drew dialogs 72 px from the top; this task changes them to the place and shade the user chose on 2026-12-28 (DS-41). |

## WHAT — the problem

The app's dialogs don't look like one system. Before this task they opened in two places, over three shades, and the designs drew one more combination:

| Dialog | Place | Shade |
|---|---|---|
| Review of a customer's data, prefix delete, role delete (AlertDialog) | Middle | Black 50% |
| Role name, the four account dialogs (Dialog) | Middle | Black 80% |
| Add photo number, printed photos (`EntryDialogContent`) | 72 px from the top | `--dialog-overlay`: `rgb(2 6 23 / 45%)` light, black 60% dark |
| The three design canvases, every dialog | 72 px from the top | As `--dialog-overlay` |

Found through the browser QA of WF-01 on 2026-12-28 (`main` @ `3d42485`, design state DC-04).

## WHY — why it matters, and why now

- DS-40 let the dialogs differ "for now". The user asked on 2026-12-28 to unify the whole design in this task: every dialog in the middle, over the grey shade the review dialog already has.
- The design comes first (DS-26), so the canvases change with the app; otherwise every later design check would report the dialogs as different.

This task was first planned the other way round, to move only the review dialog to the designed place. The user changed the direction and widened it before it was built.

## HOW — how we will solve it

### Scope

In: the place and the shade of every dialog, in light and dark, in the app and in the three design canvases; the specs that describe them.

Out:
- The phone menu (Sheet, DS-29): it opens from the side and is not a dialog.
- The dialogs' texts, content, width, corners, buttons and tablet sizes.
- How they open and close (T-038).
- New dialogs of T-012 and T-014: they use the shared components, so they get this look when they are built.

### Data changes

None.

### Steps

1. **Specs:** DS-41 and §5; DS-23, DS-39 and DS-40 point to it.
2. **Designs:** in the stylesheet of the three canvases, `.overlay` centres the dialog and `--overlay` is black at 50% in light and dark. The phone menu drew its backdrop with the same class, so `Main` gives it back its own shade (it is out of scope).
3. **Shared shade:** `DialogOverlay` in `resources/js/components/ui/dialog.tsx` uses `bg-black/50`, as `AlertDialogOverlay` does. `DialogContent` loses `overlayClassName`, so no dialog can have its own shade.
4. **The two entry dialogs:** `resources/js/components/entries/entry-dialog-content.tsx` keeps its size and corners, and takes the shared place and shade.
5. **Long dialogs:** both shared components get the largest height (the screen less 16 px on each side) and scroll inside themselves, so the review and entry dialogs no longer set it. **Unused token:** remove `--dialog-overlay` from `resources/css/app.css`.
6. **Tests** (TDR-014), Playwright (`tests/e2e/dialogs.spec.ts`): every dialog is in the middle over the same shade, in light and dark, and in English; a long dialog of each shared component on a phone-width screen stays on the screen and its button can be pressed. The test "the add dialog opens 72 px from the top, as designed" is replaced. No built page opens the printed photos dialog before T-012 and T-013, so Vitest checks it (`print-status.test.tsx`).
7. **Look at each dialog in the browser** beside its design.

## Decisions taken while planning

- Every dialog opens in the middle of the screen, over the grey shade the review dialog already has, on all screens, all in this task — decided with the user on 2026-12-28; recorded in design-system.md DS-41.
- That shade is black at 50% in light and dark, the value the review dialog had when the user chose it; recorded in design-system.md DS-41, §5.
- The canvases change to match — decided with the user on 2026-12-28.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Every dialog opens in the middle of the screen — tested (Playwright, `dialogs.spec.ts`, one of each shared component also in English; the printed photos dialog, which no built page opens yet, in Vitest, `print-status.test.tsx`).
- [x] Every dialog has the same shade, black at 50%, in light and dark — tested (Playwright).
- [x] A dialog longer than a phone-width screen stays on the screen and its button can be pressed — tested (Playwright).
- [x] The review dialog still closes at once after a successful save, and «رجوع للتعديل» keeps everything typed (DS-23) — tested: the existing tests pass.
- [x] The three canvases draw every dialog in the middle over that shade, and the built dialogs match them — checked in the browser on *screens by task* and *screens by workflow*; *screen designs* has the same stylesheet, but its dialogs open only by clicking and were not looked at.
- [x] Definition of Done (tasks/README.md) met.
