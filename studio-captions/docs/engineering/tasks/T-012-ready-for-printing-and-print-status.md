# T-012 — "Ready for Printing" List and Print Status

| | |
|---|---|
| Status | To do |
| Depends on | T-011 |
| References | PRD 00 D11, D14, D16; PRD 02 D2-9, D2-11, D2-15, D2-18, D2-31 – D2-34; PRD 03 permission table ("Mark printed / set back to not printed"), D3-24; architecture.md §4 "Ready for printing", "Print status", §5; schema.md `entries.print_status`, `print_events`; design-system.md §5 status colours; TDR-011, TDR-018 |

## Goal

Staff see, day by day, the entries that are ready for printing, mark them as printed, and can set them back to "not printed". Every change is recorded for the owner's report.

## Scope

In:
- The "ready for printing" list with its day switcher.
- Marking printed / not printed (from this list, and as a shared action reused by search in T-013).
- `print_events` rows, activity log, live updates.

Out:
- The print-status filter in search (T-013).
- The owner's report that reads `print_events` (T-015).

## Steps

1. **Access:** permission "Mark printed / set back to not printed" (staff, owner, super admin); the "عميل" account has no access and receives no broadcasts.
2. **Which entries** (D2-15, D2-18): entries that have all their photo numbers (`photo_numbers` count = `photos_expected`) and are **not printed**, for the chosen day. See open question 1 for which day an entry belongs to.
3. **Day by day** (D2-18): opens on **today** (Cairo day); the staff member can switch to another day (e.g. yesterday). Sorted **oldest first**.
4. **Row content:** photo number(s), name, time. Status badges use the design-system colours: printed (green), not printed (slate) (DS-13, §5).
5. **Mark printed / not printed** (D2-9, D2-32): toggles `entries.print_status`. Status is **printed / not printed only** (PRD 00 D11). It changes **only by hand**; copying a field never changes it (D2-31).
6. **Record every change** (D2-33, D2-34): each change writes a `print_events` row (`entry_id`, `user_id`, `action` = `printed` / `unprinted`, `created_at`). Who printed and when is **not shown on the entry**; it is for the owner's report only. Every printing counts, including reprints after a switch back.
7. **Optimistic locking** (architecture.md §5): the change sends the entry's `version`; a stale change is refused with the "just changed by someone else" warning and the latest data is loaded. `version` +1 on success.
8. **Layers:** Form Request → controller → `PrintStatusService` (contract) → repositories, all in one transaction (status + `print_events` + activity row).
9. **Activity log** (D3-24): "marked printed" / "marked not printed" through `ActivityLogService`.
10. **Live updates** (TDR-018): broadcast after commit so the ready list, search results and the report update on every allowed screen.
11. Tests: Pest for the list query (complete + not printed, chosen Cairo day, oldest first), day switching, toggle both ways, `print_events` rows on every change (reprints counted), stale-version refusal, permissions, activity rows, broadcasts; Vitest for the list and the status toggle; Playwright for: entry becomes ready → staff marks printed → it leaves the list → set back to not printed → it returns.

## Open questions (answer before starting)

1. **Which day does an entry belong to in the "ready for printing" list?** Example: the customer's data was saved yesterday, and the last photo number was added today. Does the entry appear under **yesterday** (the day the entry was saved) or **today** (the day it became ready)?

## Acceptance criteria

- [ ] List shows complete, not-printed entries for the chosen Cairo day, oldest first; opens on today; other days selectable — tested.
- [ ] Mark printed and set back to not printed both work; status changes only by hand — tested.
- [ ] Every change writes a `print_events` row; who / when is not shown on the entry — tested.
- [ ] Concurrent change refused with the warning and fresh data — tested.
- [ ] Activity rows and live updates — tested.
- [ ] Definition of Done (tasks/README.md) met.
