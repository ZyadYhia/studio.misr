# T-025 — Print Status: Mark Printed / Not Printed

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-007, T-010 |
| Related | T-012 (ready list shows the action), T-013 (action from a search result), T-014 (owner print-status edits), T-015 (reads `print_events`) |
| References | PRD 00 D11, D14, D16; PRD 02 D2-9, D2-15, D2-31 – D2-34, D2-42, D2-51; PRD 03 permission table ("Mark printed / set back to not printed"), D3-24; architecture.md §4 "Print status", §5, §6; schema.md `entries.print_status`, `entries.version`, `print_events`; design-system.md DS-13, §5 status colours; TDR-011, TDR-018 |
| Design | [Print control in Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) · [Print control and badge in Search](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas, added 2026-12-17. **Every state:** [T-025 · حالة الطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T025) — screens by task (each state, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). **Changed 2026-12-25:** the Ready screen on these boards now also shows the buttons that change the whole list; those buttons are built in T-012, this task builds only the action behind them. |

## WHAT — the problem

Staff can't mark an entry as printed or set it back to "not printed" (PRD 02 D2-9, D2-32), and nothing records who printed what and when, which the owner's report needs (D2-33, D2-34).

Split from T-012 on 2026-12-12: the print-status action is used from the "ready for printing" list (T-012), from search (T-013) and by owner edits (T-014), so it is its own problem.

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

Out:
- The "ready for printing" list, and its buttons, confirmations and messages for the whole list (T-012).
- The print-status filter and the action's place in search results (T-013).
- The owner's report (T-015).

### Data changes

None. Writes `entries.print_status`, `entries.version` and `print_events` (schema.md).

### Steps

1. **Access:** permission "Mark printed / set back to not printed" (staff, owner, super admin). The "عميل" account has no access and receives no broadcasts (TDR-018).
2. **Which entries may change** (D2-42): only an entry with all its photo numbers (`photo_numbers` count = `photos_expected`) can be marked printed; for any other entry the control isn't offered and the service refuses with a clear message. A printed entry can always be set back to not printed.
3. **Toggle** (D2-9, D2-32): sets `entries.print_status` to printed or not printed. Status is **printed / not printed only** (PRD 00 D11). It changes **only by hand**; copying a field never changes it (D2-31).
4. **Record every change** (D2-33, D2-34): each change writes a `print_events` row (`entry_id`, `user_id`, `action` = `printed` / `unprinted`, `created_at`). Who printed and when is **not shown on the entry**; it is for the owner's report only. Every printing counts, including reprints after a switch back.
5. **Optimistic locking** (architecture.md §5): the change sends the entry's `version`; a stale change is refused with the "just changed by someone else" warning and the latest data is loaded. `version` +1 on success.
6. **Layers** (architecture.md §6): Form Request → controller → `PrintStatusService` (contract) → repositories, all in one transaction (status + `print_events` + activity row). T-012, T-013 and T-014 call this same service.
7. **Status badge** (DS-13, design-system.md §5): printed (green), not printed (slate), as one reusable component.
8. **Activity log** (D3-24): "marked printed" / "marked not printed" through `ActivityLogService`.
9. **Live updates** (TDR-018): broadcast on the entries channel after commit, so the ready list, search results and the report update on every allowed screen.
10. Tests: Pest for toggling both ways, a `print_events` row on every change (reprints counted), stale-version refusal, permissions ("عميل" refused), activity rows, broadcasts, and the D2-42 rule (incomplete entry refused, set back always allowed); Vitest for the status control and the badge.

**Added (2026-12-21, T-016):** the action keys this task records get translations in `lang/ar/activity.php` / `lang/en/activity.php` and are put in their groups (PRD 03 D3-51; `App\Enums\ActivityGroup`, built in T-016): marked printed in «تمت الطباعة» / "Marked printed", set back in «رجوع لـ «لم تُطبع»» / "Set back to not printed".

**Added (2026-12-25, PRD 02 D2-51):**

11. **Several entries at once:** a second method on `PrintStatusService` (and its contract) takes the target status and a list of entries, each with its ID and `version`, through its own Form Request (same permission as step 1) and route. In **one transaction**, for each entry: when its version is stale, its status is already the target, or it is not allowed to change (step 2), it is **skipped** and left as it is; otherwise it changes exactly as in steps 3–5 and 8 (`print_status`, `version` +1, its own `print_events` row and its own activity row). An unexpected error rolls everything back. It returns the entries changed (with their new version) and the number skipped.
12. **Broadcast** (TDR-018): one event on the entries channel with the IDs of all the entries changed, and one `activity.recorded` with the IDs of all the new activity rows. `ActivityRecorded` takes one ID today and `ActivityLogService` sends it per row, so both need a way to send one event for several rows. Nothing is broadcast when every entry was skipped.
13. Tests (Pest): all changed both ways; one `print_events` row and one activity row per changed entry and none for a skipped one; stale version, already-changed and incomplete entries skipped while the rest are saved; an error rolls everything back; "عميل" refused; one event per channel carrying all the IDs.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Entries without all their photo numbers** (open question 1, option A): only entries with all their photo numbers can be marked printed; the control isn't offered otherwise and the server refuses. Setting a printed entry back to not printed is always allowed. Recorded in PRD 02 D2-42.

Decided with the user on 2026-12-25 (T-012 has the full list):

- **Several entries at once:** an entry someone else changed meanwhile is skipped and the rest are changed, instead of refusing the whole change. Recorded in PRD 02 D2-51, architecture.md §5.

Technical decision taken while planning on 2026-12-25: one broadcast per channel for the whole change, not one per entry. Recorded in TDR-018.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] Mark printed and set back to not printed both work; status changes only by hand — tested.
- [ ] Every change writes a `print_events` row; who / when is not shown on the entry — tested.
- [ ] Concurrent change refused with the warning and fresh data — tested.
- [ ] Only entries with all their photo numbers can be marked printed (D2-42), enforced on the server — tested.
- [ ] Activity rows and live updates — tested.
- [ ] Several entries can be changed at once: each one counts on its own, those changed by someone else are skipped, and the numbers changed and skipped are returned (D2-51) — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-25** — Added the action for several entries at once (steps 11–13), used by the T-012 buttons that change the whole list. Requested by the user. Specs: PRD 02 D2-51; architecture.md §4, §5; TDR-018.
