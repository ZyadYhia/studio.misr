# T-025 — Print Status: Mark Printed / Not Printed

| | |
|---|---|
| Status | Done |
| Last groomed | 2026-12-28 |
| Type | Feature |
| Depends on | T-007, T-010, T-036, T-037 |
| Related | T-012 (ready list shows the action), T-013 (action from a search result), T-014 (owner print-status edits), T-015 (reads `print_events`) |
| References | PRD 00 D11, D14, D16; PRD 02 D2-9, D2-15, D2-31 – D2-34, D2-37, D2-42, D2-51, D2-53, D2-55; PRD 03 permission table ("Mark printed / set back to not printed"), D3-24; architecture.md §4 "Print status", §5, §6; schema.md `photo_numbers.print_status`, `entries.version`, `print_events`; design-system.md DS-13, DS-37, DS-39, DS-40, §5 status colours; TDR-011, TDR-018 |
| Design | [Print control in Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) · [Print control and badge in Search](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas, added 2026-12-17. **Every state:** [T-025 · حالة الطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T025) — screens by task (each state, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). **Changed 2026-12-25:** the Ready screen on these boards now also shows the buttons that change the whole list; those buttons are built in T-012, this task builds only the action behind them. **Changed again 2026-12-25 (D2-53):** the photo dialog, the partly printed entry and the status per photo on the edit screen, on all three canvases; approved by the user on 2026-12-25. **Changed 2026-12-28 (D2-42):** Search on all three canvases offers «رجوع لـ «لم تُطبع»» for an entry still missing a photo number with a printed photo, and its dialog ticks only the printed photos (new state «البحث — عميل ناقصه رقم صورة»). Approved by the user on 2026-12-28. |

## WHAT — the problem

Staff can't mark an entry as printed or set it back to "not printed" (PRD 02 D2-9, D2-32), and nothing records who printed what and when, which the owner's report needs (D2-33, D2-34).

Split from T-012 on 2026-12-12: the print-status action is used from the "ready for printing" list (T-012), from search (T-013) and by owner edits (T-014), so it is its own problem.

**Changed (2026-12-25, requested by the user):** the status was one per entry, so an entry with 3 photos could only be all printed or not printed at all. Each **photo** now has its own status (PRD 02 D2-53). Where a step below says "entry" and D2-53 says "photo", steps 14 – 19 win.

## WHY — why it matters, and why now

Always knowing what is printed and what isn't is part of PRD 00 D14's definition of success. The owner's report (T-015) counts the `print_events` rows this task writes (PRD 00 D16).

It comes now in the build order because T-012, T-013, T-014, T-015 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

From any screen that shows an entry and offers the action, staff mark it printed or set it back to not printed; every change writes a `print_events` row, is logged and appears live everywhere.

### Scope

In:
- One shared print-status action (backend and a reusable frontend control) and the printed / not printed status badge.
- `print_events` rows, optimistic locking, activity log, live updates.
- The same action for several entries at once (backend only, D2-51; added 2026-12-25).
- The status per photo, the photo dialog and the «طُبع 1 من 3» text as reusable components (D2-53, DS-39; added 2026-12-25).
- `entries.version` +1 when photo numbers are added to a saved entry (`PhotoNumberService::add()`, built in T-011; added 2026-12-28).

Out:
- The "ready for printing" list, and its buttons, confirmations and messages for the whole list (T-012).
- The print-status filter and the action's place in search results (T-013).
- The owner's report (T-015).

### Data changes

None in this task. The status per photo and `print_events.photo_number_id` come from T-036 (moved there on 2026-12-25). Writes `photo_numbers.print_status`, `entries.version` and `print_events` (schema.md).

### Steps

1. **Access:** permission "Mark printed / set back to not printed" (staff, owner, super admin). The "عميل" account has no access and receives no broadcasts (TDR-018).
2. **Which entries may change** (D2-42): only an entry with all its photo numbers (`photo_numbers` count = `photos_expected`) can be marked printed; for any other entry the control isn't offered and the service refuses with a clear message. A printed entry can always be set back to not printed.
3. **Toggle** (D2-9, D2-32): sets ~~`entries.print_status`~~ `photo_numbers.print_status` (changed 2026-12-25, T-036) to printed or not printed. Status is **printed / not printed only** (PRD 00 D11). It changes **only by hand**; copying a field never changes it (D2-31).
4. **Record every change** (D2-33, D2-34): each change writes a `print_events` row (~~`entry_id`~~ `photo_number_id`, changed 2026-12-25, T-036; `user_id`, `action` = `printed` / `unprinted`, `created_at`). Who printed and when is **not shown on the entry**; it is for the owner's report only. Every printing counts, including reprints after a switch back.
5. **Optimistic locking** (architecture.md §5): the change sends the entry's `version`; a stale change is refused with the "just changed by someone else" warning and the latest data is loaded. `version` +1 on success.
6. **Layers** (architecture.md §6): Form Request → controller → `PrintStatusService` (contract) → repositories, all in one transaction (status + `print_events` + activity row). T-012, T-013 and T-014 call this same service.
7. **Status badge** (DS-13, design-system.md §5): printed (green), not printed (slate), as one reusable component.
8. **Activity log** (D3-24): "marked printed" / "marked not printed" through `ActivityLogService`.
9. **Live updates** (TDR-018): broadcast on the entries channel after commit, so the ready list, search results and the report update on every allowed screen.
10. Tests: Pest for toggling both ways, a `print_events` row on every change (reprints counted), stale-version refusal, permissions ("عميل" refused), activity rows, broadcasts, and the D2-42 rule (incomplete entry refused, set back always allowed); Vitest for the status control and the badge.

**Added (2026-12-21, T-016):** the action keys this task records get translations in `lang/ar/activity.php` / `lang/en/activity.php` and are put in their groups (PRD 03 D3-51; `App\Enums\ActivityGroup`, built in T-016): marked printed in «تمت الطباعة» / "Marked printed", set back in «رجوع لـ «لم تُطبع»» / "Set back to not printed".

**Added (2026-12-25, PRD 02 D2-51):**

11. **Several entries at once:** a second method on `PrintStatusService` (and its contract) takes the target status and a list of entries, each with its ID and `version`, through its own Form Request (same permission as step 1) and route. In **one transaction**, for each entry: when its version is stale, its status is already the target, or it is not allowed to change (step 2), it is **skipped** and left as it is; otherwise it changes exactly as in steps 3–5 and 8 (the status of its photos, `version` +1, its own `print_events` rows and its own activity row). An unexpected error rolls everything back. It returns the entries changed (with their new version) and the number skipped.
12. **Broadcast** (TDR-018): one event on the entries channel with the IDs of all the entries changed, and one `activity.recorded` with the IDs of all the new activity rows. The one `activity.recorded` for several rows is built in T-037. Nothing is broadcast when every entry was skipped.
13. Tests (Pest): all changed both ways; one `print_events` row per changed photo and one activity row per changed entry, and none for a skipped one; stale version, already-changed and incomplete entries skipped while the rest are saved; an error rolls everything back; "عميل" refused; one event per channel carrying all the IDs.

**Added (2026-12-25, PRD 02 D2-53, DS-39) — status per photo:**

14. **What is sent:** the entry's ID and `version`, and the IDs of its photo numbers that must be printed; the rest of its photos become not printed. The service changes only the photos whose status differs, and refuses a photo number of another entry. Locking stays on the entry (step 5): one save = `version` +1, however many photos changed.
15. **Rules per photo:** marking needs an entry with all its photo numbers; setting back is always allowed (D2-42).
16. **Records:** one `print_events` row per photo changed (step 4). In the activity history, one row per entry and direction, with the photo numbers changed in its values: a save that marks two photos and sets one back writes one "marked printed" row and one "set back" row.
17. **The entry's status:** printed when it has all its photo numbers and all are printed. One query scope and one DTO field (status, photos printed, photos in all) used by T-012, T-013, T-014 and T-015, not repeated in each.
18. **Frontend:** the print control marks or sets back at once for an entry with one photo; with several it opens the photo dialog (every photo ticked, printed ones too), for marking and for setting back. The status badge shows «طُبع 1 من 3» when only some are printed. On a stale version the dialog closes, the warning shows and the latest data loads.
19. **Several entries at once** (step 11): marking covers every photo not printed yet of each entry; setting back takes the photo number IDs of each entry, so the caller can send only those marked on its screen (D2-51).
20. Tests: Pest for one photo of three printed (entry still not printed, one `print_events` row), all three printed (entry printed, three rows), marking and setting back in one save, a photo number of another entry refused, the number of photos raised after printing (entry not printed, its printed photos kept and can be set back), one version step and one broadcast per save; Vitest for the dialog (every photo ticked, save disabled with no change, cancel sends nothing), the control with one and with several photos, and the badge.

**Added (2026-12-28, grooming):**

21. **Names:** `PUT /entries/{entry}/print-status` for one entry and `PUT /entries/print-status` for several (architecture.md §4 "Screen URLs"); activity actions `entry.printed` and `entry.set_not_printed` (TDR-011); event `App\Events\PrintStatusChanged`, `print_status.changed`, on the `entries` channel (TDR-018).
22. **Version when photo numbers are added** (D2-37, architecture.md §5): `PhotoNumberService::add()` adds 1 to `entries.version` in its transaction, once per save. It still sends no version and keeps its own check (D2-54 e).
23. **Entry still missing a photo number** (D2-42): with a printed photo, the control offers only setting back; the dialog ticks only the printed photos and disables the others. With no printed photo there is no control.
24. **A change that isn't saved** (D2-55, DS-39): refused for an old version: the dialog closes, a warning toast shows and the latest data loads. Failed (network or server): the dialog stays open with its ticks and the red alert; with one photo, an error toast.
25. **Dialog place and shade** (DS-39): ~~72 px from the top over `bg-dialog-overlay`, as `add-numbers-dialog.tsx` does.~~ **Changed (2026-12-28):** in the middle of the screen over the shared shade, with every other dialog (DS-41, T-039).
26. Tests: Pest for the version going up once when several photo numbers are added, a print change sent with the version from before that refused, and an entry created with its numbers staying at version 1; Vitest for steps 23 and 24. **No Playwright test and no browser check of the look in this task**, because no screen shows the control yet: they are done with the screens that use it (T-012, T-013, T-014).

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Entries without all their photo numbers** (open question 1, option A): only entries with all their photo numbers can be marked printed; the control isn't offered otherwise and the server refuses. Setting a printed entry back to not printed is always allowed. Recorded in PRD 02 D2-42.

Decided with the user on 2026-12-25 (T-012 has the full list):

- **Several entries at once:** an entry someone else changed meanwhile is skipped and the rest are changed, instead of refusing the whole change. Recorded in PRD 02 D2-51, architecture.md §5.

Decided with the user on 2026-12-25 (print status per photo, recorded in PRD 02 D2-53):

- **Partly printed entry:** stays "not printed" with the number printed next to it, in the ready list and under the "not printed" filter; no third status.
- **The dialog opens with every photo ticked.**
- **Setting back** uses the same dialog.

Technical decisions taken while planning on 2026-12-25: the status is stored on `photo_numbers` only and the entry's status is worked out from it, so the two can't disagree; `print_events` points to the photo number. Recorded in schema.md.

Technical decision taken while planning on 2026-12-25: one broadcast per channel for the whole change, not one per entry. Recorded in TDR-018.

Decided with the user on 2026-12-28 while grooming:

- **Adding a photo number counts as a change to the entry** and adds 1 to its version; recorded in PRD 02 D2-37, architecture.md §5, schema.md `entries.version`.
- **An entry still missing a photo number** can only have its printed photos set back, from a dialog with only those ticked; recorded in PRD 02 D2-42, D2-53, design-system.md DS-39.
- **Refused and failed changes:** a toast when someone else changed the entry, the alert inside the dialog when the save fails; recorded in PRD 02 D2-55, design-system.md DS-39.
- **Look and Playwright** are checked with T-012, T-013 and T-014; recorded in step 26.
- **Dialog place and shade** as the add photo number dialog; recorded in design-system.md DS-39, DS-40.
- **URLs, action keys and event name:** recorded in architecture.md §4, TDR-011, TDR-018.

**Decided while building (2026-12-28, with the user):**

- **What a print row shows in the activity history:** the print status, old and new, as the Activity design draws it, and under it the photo numbers changed. Recorded in PRD 03 D3-53, TDR-011.
- **The message when the server refuses to mark an entry still missing a photo number:** «العميل ده لسه ناقصه رقم صورة. ضيف باقي الأرقام الأول.» / "This customer is still missing a photo number. Add the other numbers first." Recorded in PRD 02 D2-42.
- **The «رجوع لـ «لم تُطبع»» button** was drawn in two ways (Ready: ghost with `RotateCcw`; Search: outline with `Printer`). It is the ghost one with `RotateCcw` on both screens, and the Search design is changed to match. Recorded in design-system.md DS-39.
- **Warning and error toasts** (found in the task's review): `TriangleAlert` in amber and in red. Recorded in design-system.md DS-40.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Mark printed and set back to not printed both work; status changes only by hand — tested.
- [x] Every change writes a `print_events` row; who / when is not shown on the entry — tested.
- [x] Concurrent change refused with the warning and fresh data — tested.
- [x] Only entries with all their photo numbers can be marked printed (D2-42), enforced on the server — tested.
- [x] Each photo has its own status; an entry is printed only when all its photos are, and each photo counts on its own in `print_events` (D2-53) — tested.
- [x] An entry with several photos opens the dialog with every photo ticked, for marking and for setting back; one photo needs one press (D2-53, DS-39) — tested.
- [x] Activity rows and live updates — tested.
- [x] Several entries can be changed at once: each one counts on its own, those changed by someone else are skipped, and the numbers changed and skipped are returned (D2-51) — tested.
- [x] Adding photo numbers to a saved entry adds 1 to its version, and a print change based on the older version is refused (D2-37) — tested.
- [x] An entry still missing a photo number offers only setting back its printed photos, with only those ticked in the dialog (D2-42) — tested.
- [x] A refused change closes the dialog with a warning toast; a failed one keeps the dialog and its ticks with the alert, or shows a toast for one photo (D2-55) — tested.
- [x] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-28** — Groomed: steps 21 – 26 and three acceptance criteria added (see the grooming log). Specs: PRD 02 D2-37, D2-42, D2-53, D2-55; architecture.md §4, §5; schema.md; design-system.md DS-39, DS-40; TDR-011; TDR-018.
- **2026-12-25** — Print status moved from the entry to each photo, with the photo dialog (steps 14 – 20). The database change is T-036 and the single history event is T-037, because the tasks that built them (T-003, T-010, T-016) are Done. Requested by the user. Specs: PRD 02 D2-53 (and the rules it changes); PRD 00 D11, D16; schema.md; architecture.md §4; design-system.md DS-39; TDR-018.
- **2026-12-25** — Added the action for several entries at once (steps 11–13), used by the T-012 buttons that change the whole list. Requested by the user. Specs: PRD 02 D2-51; architecture.md §4, §5; TDR-018.

## Grooming log

### 2026-12-28

- Baseline: planned on 2026-12-25 (commit `ec091b3`).
- Stale since baseline: nothing the steps relied on was removed. T-011, T-034, T-036 and T-037 landed; T-011 added the toast look and the dialog place this task now uses (DS-40).
- Code checked: exists and fits: `Permission::MarkPrinted`, `App\Enums\PrintStatus`, `App\Enums\PrintAction`, `App\Models\PhotoNumber`, `App\Models\PrintEvent`, `entries.version`, `ActivityLogService::recordMany()`, `App\Events\LiveUpdate`, the two empty groups in `App\Enums\ActivityGroup`. Missing, built here: the service, the `print_events` repository, Form Requests, policy ability, controller, routes, event, DTO, badge, control and dialog. Differs from schema.md: `PhotoNumberService::add()` did not change `entries.version`.
- Impact on current code: `PhotoNumberService` and `EntryRepository` with their contracts; `PhotoNumberRepository`; `EntryPolicy` / `PhotoNumberPolicy`; `ServiceLayerServiceProvider`; `ActivityGroup`; `lang/{ar,en}/activity.php`; `routes/web.php`; `resources/js/components/ui/sonner.tsx` (it has only a success icon, and this task needs warning and error toasts); generated TypeScript types; `tests/Feature/Entries/WaitingListTest.php`. No migration.
- Decided with the user: see "Decided with the user on 2026-12-28" above.
- Still open: no questions. The Search design for an entry still missing a photo number (D2-42) was changed and approved by the user on 2026-12-28.
- Result: Ready to build.
