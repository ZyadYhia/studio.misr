# T-012 — "Ready for Printing" List

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-011, T-025 |
| Related | T-013 (search, the other place the print-status action appears) |
| References | PRD 00 D14; PRD 02 D2-15, D2-18, D2-41, D2-42, D2-45; PRD 03 permission table ("Mark printed / set back to not printed"); architecture.md §4 "Ready for printing", §5 (time), §6; schema.md `entries`, `photo_numbers`; design-system.md §5 status colours, DS-24; TDR-018 |
| Design | [Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) — screen designs canvas, added 2026-12-17. **Every state:** [T-012 · جاهز للطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T012) — screens by task (each state, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Staff can't see which entries are ready for printing: those that have all their photo numbers and aren't printed yet, day by day (PRD 02 D2-15, D2-18).

Marking printed / not printed was split out to T-025 on 2026-12-12; this list shows that action on each row.

## WHY — why it matters, and why now

Knowing what still has to be printed is part of PRD 00 D14's definition of success. Without the list, staff would have to search entry by entry to find what is ready.

It comes now in the build order because T-014 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Staff see, day by day, the entries that are ready for printing, oldest first by default (sort dropdown, 2026-12-16), and mark them printed from the list with T-025's action; a printed entry leaves the list.

### Scope

In:
- The "ready for printing" list with its day switcher.
- The T-025 print-status control on each row.
- Live updates of the list.

Out:
- The print-status action itself, `print_events` and its activity log (T-025).
- The print-status filter in search (T-013).

### Data changes

None. Reads `entries` and `photo_numbers` (schema.md).

### Steps

1. **Access:** permission "Mark printed / set back to not printed" (staff, owner, super admin), the same permission the menu uses for this list (T-021); the "عميل" account has no access and receives no broadcasts.
2. **Which entries** (D2-15, D2-18): entries that have all their photo numbers (`photo_numbers` count = `photos_expected`) and are **not printed**, for the chosen day. An entry belongs to the Cairo day it **became ready**: the day of its latest `photo_numbers.created_at` (D2-41).
3. **Day by day** (D2-18): opens on **today** (Cairo day, architecture.md §5); the staff member can switch to another day (e.g. yesterday). Sorted **oldest first** by default. **Changed 2026-12-16:** the order is by the time the data was entered (`entries.created_at`), and a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" lets staff switch it; oldest first stays the default here (D2-18, the exception to D2-45). The choice is kept while switching days and returns to oldest first when the screen is opened again.
4. **Row content:** photo number(s), name, time, the status badge and the mark-printed control from T-025.
5. **Layers** (architecture.md §6): Form Request (day + permission) → controller → service contract → `EntryRepository` query; rows returned as output DTOs.
6. **Live updates** (TDR-018): the list refreshes on entries-channel events (entry becomes complete, marked printed or set back), through the T-007 hook.
7. Tests: Pest for the list query (complete + not printed, chosen Cairo day by the last photo number's time — e.g. saved yesterday, completed today → today's list, oldest first by `entries.created_at` by default, newest first when chosen), day switching (sort kept), permissions; Vitest for the list; Playwright for: entry becomes ready → staff marks printed → it leaves the list → set back to not printed → it returns.

**Added (2026-12-17, T-021):** the route `/entries/ready` (name `entries.ready`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Which day an entry belongs to** (open question 1): the Cairo day it **became ready**, i.e. the day its last photo number was added (the latest `photo_numbers.created_at` of the entry), not the day it was saved. Recorded in PRD 02 D2-41.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] List shows complete, not-printed entries for the chosen Cairo day, oldest first by default; opens on today; other days selectable — tested.
- [ ] Sort dropdown switches oldest / newest first by entry time, kept while switching days — tested.
- [ ] Marking printed from the list (T-025) removes the entry; setting it back returns it — tested.
- [ ] The list updates live — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-16** — Added the sort dropdown; oldest first stays the default; the order is by the time the data was entered (`entries.created_at`) (step 3). Specs: PRD 02 D2-18, D2-45; design-system.md DS-24.

