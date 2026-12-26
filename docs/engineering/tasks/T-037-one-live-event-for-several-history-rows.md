# T-037 — One Live Event for Several Activity History Rows

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-004, T-007, T-016 |
| Related | T-025 (first user: printing several entries or photos at once), T-012 (the buttons for the whole list) |
| References | PRD 02 D2-51, D2-53; PRD 03 D3-24; TDR-011; TDR-018 (history event, "Several entries changed at once"); architecture.md §5, §6; TDR-014 |
| Design | — (no screen) |

## WHAT — the problem

One action can now write several activity history rows: marking the whole "ready for printing" list writes one row per entry (PRD 02 D2-51). TDR-018 says such a change sends **one** `activity.recorded` event with the IDs of all its rows, but the code sends one event per row: `ActivityLogService::record()` broadcasts for each row, and `ActivityRecorded` takes one ID.

## WHY — why it matters, and why now

- A broadcast may wait up to 2 seconds when Reverb is down (TDR-018), so marking 40 customers printed could hold the request for over a minute.
- The history event was built in T-016, and `ActivityLogService` in T-004. Both are Done, so the change is a task of its own. Asked by the user on 2026-12-25.
- T-025 needs it for its action on several entries.

## HOW — how we will solve it

### Scope

In:
- Recording several activity rows with one event.

Out:
- The print-status action that uses it, and its event on the `entries` channel (T-025).
- The history screen: it already reloads on `activity.recorded` whatever the number of IDs.

### Data changes

None.

### Steps

1. **`ActivityRecorded`** takes the list of row IDs. Its name, channel and payload shape (`{"ids": [...]}`) stay the same.
2. **`ActivityLogServiceContract`** gets a second method that takes a list of `ActivityData`. It writes one row for each, in the order given, with the same properties as `record()` (role, account, IP, user agent), and sends one `ActivityRecorded` with all the IDs after commit. An empty list writes and sends nothing.
3. **`record()`** keeps its signature and behaviour, one row and one event with one ID, and shares the code that writes a row. Its present callers don't change.
4. **Tests** (Pest): several rows → one event with all the IDs, sent only after commit; each row has its own subject, old and new values; an empty list sends nothing; a rollback leaves no row and sends nothing; a broadcasting failure doesn't undo the rows; the existing `record()` tests still pass.

## Decisions taken while planning

- One event for the whole change: decided while planning T-025 on 2026-12-25; recorded in TDR-018.
- The user asked on 2026-12-25 for new tasks where the tasks behind a changed spec are already Done.

**Decided while building (2026-12-26, with the user):**
- The new method of `ActivityLogServiceContract` (step 2) is **`recordMany`**. Recorded in TDR-018.
- The branch starts from `main`, not from T-036 (PR #39, still open), because T-037 doesn't need T-036's code.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Recording several rows sends one `activity.recorded` with all their IDs, after commit — tested. *Proof:* tests/Feature/ActivityLog/ActivityLogServiceTest.php (one event with all the IDs only after the commit; one row each, in order, with its own subject and values; the rows stay when the event can't be sent).
- [x] Recording one row works as before — tested. *Proof:* tests/Feature/ActivityLog/ActivityLogServiceTest.php (one event with one ID, and the earlier `record()` tests unchanged); tests/Feature/ActivityLog/ActivityHistoryTest.php (live updates, unchanged).
- [x] An empty list or a rollback sends nothing — tested. *Proof:* tests/Feature/ActivityLog/ActivityLogServiceTest.php (nothing written or sent for an empty list; no row and no event on a rollback).
- [x] Definition of Done (tasks/README.md) met.
