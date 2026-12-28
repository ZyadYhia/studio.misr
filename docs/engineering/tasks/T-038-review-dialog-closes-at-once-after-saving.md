# T-038 — Review Dialog Closes at Once After Saving

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010 |
| Related | T-010 (built the dialog and the form), T-014 (reuses the dialog on the edit screen) |
| References | PRD 01 D1-20, D1-21, D1-24, D1-33 – D1-38; design-system.md DS-11, DS-23; TDR-013, TDR-014; architecture.md §4 "Customer entry" |
| Design | [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Customer entry — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist already and don't change: in the clickable form «تأكيد» closes the dialog with no fade (design-system.md DS-26, DS-31). |

## WHAT — the problem

After a successful «تأكيد» on the customer form, the «راجع البيانات قبل الحفظ» dialog stays on screen for about 0.2 seconds while it fades out, and its content changes during that time. Found in the browser QA of WF-01 on 2026-12-28 (`main` @ `b0212bc`, finding b1).

| Form language | What is seen while the dialog fades | Seen |
|---|---|---|
| English | It turns Arabic, loses the customer's data, jumps past the left edge of the screen and slides back | 3 of 3 times |
| Arabic | It loses the customer's data | 2 of 2 times |

**To reproduce:** on the tablet («عميل»), switch to English, type a name, press "Save", then "Confirm", and watch the dialog close.

**Cause:** `clear()` in `resources/js/pages/entries/create.tsx` empties the captions, closes the dialog and puts the language back to Arabic in the same step. The shared AlertDialog keeps its content on screen for its closing animation, so the dialog is drawn again with the empty form and the Arabic direction.

The staff PC form runs the same `clear()` with the same dialog, so its data is emptied in the same way (read in the code; QA tested the tablet only). It doesn't change language.

**What should happen:** after a successful save the dialog closes at once, with no fade (design-system.md DS-23, changed 2026-12-28). The saved data is correct and isn't part of the problem.

## WHY — why it matters, and why now

- An English-speaking customer sees the screen jump and turn Arabic right after confirming their data.
- T-010 built the dialog and is Done. Its specs said what the dialog shows and what its buttons do, but not how it closes. That is what is different this time.
- T-014 reuses the same dialog on the edit screen, so it is fixed before that screen is built.

The user asked for this task on 2026-12-28, after the QA of WF-01.

## HOW — how we will solve it

### Scope

In: closing the review dialog after a successful save, on the tablet form and the staff PC form.

Out:
- Closing with «رجوع للتعديل» or Escape, and closing after a failed or refused save: they keep the fade, because the form keeps its data and language (PRD 01 D1-34, D1-38).
- The opening animation, and the dialog's place and shade (DS-40).
- The shared AlertDialog (`components/ui/alert-dialog.tsx`) and the other dialogs that use it.
- The edit screen (T-014).

### Data changes

None.

### Steps

1. **Close at once** (DS-23): in `resources/js/pages/entries/create.tsx`, give `ConfirmEntryDialog` a `key` held in state, and change it in the save's `onSuccess`, together with `clear()`. React then removes the old dialog and its shade straight away instead of playing the closing animation. The form still clears, and the tablet still returns to Arabic, at the same moment (D1-21, D1-24). Don't delay either of them.
2. **Nothing is left behind:** after the dialog is removed, the page can be scrolled, clicked and typed in at once, for the next customer.
3. **Tests** (TDR-014):
   - Playwright (`tests/e2e/entries.spec.ts`), because the Vitest environment plays no CSS animation: record the dialog's `data-state` from before «تأكيد» until the message shows, and check that it is never on screen as `closed`. Cases: tablet in English, tablet in Arabic, staff PC.
   - Playwright: right after the save, the next customer's name can be typed, and a second save opens the dialog with the new data only.
   - Playwright: «رجوع للتعديل» still closes the dialog and keeps the data.
   - The existing Vitest and Playwright tests keep passing.
4. **Look at it in the browser** beside the T-010 board: the "after saving" states of the tablet (Arabic and English customer) and of the staff PC.

## Decisions taken while planning

Decided with the user on 2026-12-28, recorded in design-system.md DS-23:

- After a successful save the dialog closes at once, instead of fading out with its content kept.
- The fix covers both the tablet and the staff PC form.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] After a successful «تأكيد» on the tablet, in Arabic and in English, the dialog is gone at once: it is never seen empty, in another language or in another place — tested (Playwright): `entries.spec.ts` "the review dialog closes at once after a save, and the next customer can start", tablet in Arabic and in English; all failed before the fix.
- [x] The same on the staff PC form — tested (Playwright): the same test, staff PC; it failed before the fix too, so the staff form had the same problem.
- [x] The form still clears at once, the tablet returns to Arabic, and the post-save message shows for 5 seconds in the customer's language (PRD 01 D1-20, D1-21, D1-24, D1-31) — tested: Vitest `create.test.tsx` "saves on confirm, clears the form, thanks the customer for 5 seconds and goes back to Arabic"; Playwright `entries.spec.ts` (tablet flows).
- [x] The next customer can type and save straight after — tested (Playwright): the same test types the next name straight away, and the dialog opens with the new data only.
- [x] «رجوع للتعديل» and a failed save still close the dialog and keep everything typed (PRD 01 D1-34, D1-38) — tested: Playwright (the same test, back to edit still fades); Vitest `create.test.tsx` "keeps the data and says so when the save fails".
- [x] Definition of Done (tasks/README.md) met — `composer check`, `npm run build` and `npm run test:e2e` pass; every state on the T-010 board checked on the local site. 15 of the 16 match; the review dialog itself opens in the middle over the shared shade, while the design draws it near the top over a lighter one. That difference was there before this task, is out of its scope, and is allowed for now by design-system.md DS-40.
