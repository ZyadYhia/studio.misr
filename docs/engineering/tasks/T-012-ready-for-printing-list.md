# T-012 — "Ready for Printing" List

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-011, T-025 |
| Related | T-013 (search, the other place the print-status action appears) |
| References | PRD 00 D14; PRD 02 D2-15, D2-18, D2-41, D2-42, D2-45, D2-51 – D2-53; PRD 03 permission table ("Mark printed / set back to not printed"); architecture.md §4 "Ready for printing", §5 (time), §6; schema.md `entries`, `photo_numbers`; design-system.md §5 status colours, DS-24, DS-38, DS-39; TDR-018 |
| Design | [Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) — screen designs canvas, added 2026-12-17. **Every state:** [T-012 · جاهز للطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T012) — screens by task (each state, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). **Changed 2026-12-25:** the buttons that change the whole list, their confirmations and messages, and the empty list were added to all three. Approved by the user on 2026-12-25. **Changed again 2026-12-25 (D2-53):** entries with several photos (partly printed row, photo dialog); approved by the user on 2026-12-25. |

## WHAT — the problem

Staff can't see which entries are ready for printing: those that have all their photo numbers and aren't printed yet, day by day (PRD 02 D2-15, D2-18).

Marking printed / not printed was split out to T-025 on 2026-12-12; this list shows that action on each row.

**Added (2026-12-25, requested by the user):** when a whole day has been printed, pressing "printed" row by row is slow. Staff need one button that marks the whole list printed, and one that sets it back to not printed (PRD 02 D2-51).

## WHY — why it matters, and why now

Knowing what still has to be printed is part of PRD 00 D14's definition of success. Without the list, staff would have to search entry by entry to find what is ready.

It comes now in the build order because T-014 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Staff see, day by day, the entries that are ready for printing, oldest first by default (sort dropdown, 2026-12-16), and mark them printed from the list with T-025's action, one by one or all at once (D2-51); ~~a printed entry leaves the list.~~ **Changed (2026-12-25):** a row marked printed here stays until the page refreshes or the day changes, then leaves the list (D2-52).

### Scope

In:
- The "ready for printing" list with its day switcher.
- The T-025 print-status control on each row.
- The buttons «تمت طباعة الكل» and «رجوع الكل لـ «لم تُطبع»» with their confirmations and result messages (D2-51, DS-38), and the empty list (added 2026-12-25).
- Live updates of the list.

Out:
- The print-status action itself, for one entry or several at once, `print_events` and its activity log (T-025).
- The print-status filter in search (T-013).

### Data changes

None. Reads `entries` and `photo_numbers` (schema.md).

### Steps

1. **Access:** permission "Mark printed / set back to not printed" (staff, owner, super admin), the same permission the menu uses for this list (T-021); the "عميل" account has no access and receives no broadcasts.
2. **Which entries** (D2-15, D2-18): entries that have all their photo numbers (`photo_numbers` count = `photos_expected`) and are **not printed**, for the chosen day. An entry belongs to the Cairo day it **became ready**: the day of its latest `photo_numbers.created_at` (D2-41).
3. **Day by day** (D2-18): opens on **today** (Cairo day, architecture.md §5); the staff member can switch to another day (e.g. yesterday). Sorted **oldest first** by default. **Changed 2026-12-16:** the order is by the time the data was entered (`entries.created_at`), and a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" lets staff switch it; oldest first stays the default here (D2-18, the exception to D2-45). The choice is kept while switching days and returns to oldest first when the screen is opened again.
4. **Row content:** photo number(s), name, time, the status badge and the mark-printed control from T-025.
5. **Layers** (architecture.md §6): Form Request (day + permission) → controller → service contract → `EntryRepository` query; rows returned as output DTOs.
6. **Live updates** (TDR-018): the list refreshes on entries-channel events (entry becomes complete, marked printed or set back), through the T-007 hook. **Added (2026-12-25, D2-52):** the server's list holds not-printed entries only; the page keeps the rows **this user marked printed on this screen**, in their place with the printed badge and the version the action returned, until the page refreshes or another day is chosen. A reload started by a live update must not drop them. An entry printed on another screen leaves the list at once.
7. **Change the whole list** (added 2026-12-25, D2-51, DS-38): «تمت طباعة الكل» sends the ID and version of every not-printed row in the list of the chosen day; «رجوع الكل لـ «لم تُطبع»» sends those of the rows still shown as printed (step 6). Each opens its AlertDialog with the number of customers; nothing is sent before it is confirmed, and «إلغاء» changes nothing. Both call T-025's action for several entries (T-025 step 11). The toast shows the number changed and, when there are any, the number skipped; skipped rows are reloaded with their latest data. The first button is disabled when nothing is left to mark; the second shows only while there are rows marked printed.
8. **Empty list** (added 2026-12-25, D2-52, DS-38): when the chosen day has no rows, the empty state replaces the table.
9. Tests: Pest for the list query (complete + not printed, chosen Cairo day by the last photo number's time — e.g. saved yesterday, completed today → today's list, oldest first by `entries.created_at` by default, newest first when chosen), day switching (sort kept), permissions; Vitest for the list; Playwright for: entry becomes ready → staff marks printed → ~~it leaves the list → set back to not printed → it returns~~ **(changed 2026-12-25)** it stays with the printed badge → set back from the list → marked again → page refreshed → it is gone → set back from search → it returns. **Added (2026-12-25):** Vitest for both buttons (shown / disabled, number in the dialog, cancel sends nothing, only the rows shown are sent, toast with and without skipped), rows kept through a live reload and dropped on a day change, and the empty list; Playwright for: mark all → confirm → all printed → set all back → confirm → all not printed.

**Added (2026-12-25, PRD 02 D2-53) — entries with several photos:**

10. A row whose photos are only partly printed is **not printed**: it stays in the list, also after a refresh, with «طُبع 1 من 3» under its badge. The control on a row with several photos opens T-025's photo dialog. Step 2's "not printed" means "not all photos printed".
11. «تمت طباعة الكل» marks every photo not printed yet, with no dialog. «رجوع الكل لـ «لم تُطبع»» sends, for each row shown as printed, only the photo numbers **this user marked on this screen**; partly printed rows are not included. The page keeps those photo numbers together with the rows it keeps (step 6).
12. Tests: Pest for the list query with a partly printed entry; Vitest for the partly printed row, the dialog opening for several photos only, and what each button sends (a photo printed earlier is not set back); Playwright for: 3 photos → untick 2 → save → row stays with «طُبع 1 من 3» → refresh → still there → mark all → printed.

**Added (2026-12-17, T-021):** the route `/entries/ready` (name `entries.ready`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Which day an entry belongs to** (open question 1): the Cairo day it **became ready**, i.e. the day its last photo number was added (the latest `photo_numbers.created_at` of the entry), not the day it was saved. Recorded in PRD 02 D2-41.

Decided with the user on 2026-12-25:

- **What "set all back" covers:** only the rows marked printed that are still shown in the list, not everything printed that day. Recorded in PRD 02 D2-51.
- **How long a printed row stays:** until the page refreshes or the day changes, as the design shows; the task said it leaves at once. Recorded in PRD 02 D2-52.
- **Confirmation:** both buttons ask first, with the number of customers. Recorded in PRD 02 D2-51, design-system.md DS-38.
- **Someone else changed an entry meanwhile:** it is skipped, the rest are changed, and the message gives both numbers. Recorded in PRD 02 D2-51, architecture.md §5.

## Open questions (answer before starting)

None. The design changes of 2026-12-25 were approved by the user the same day (see Design).

## Acceptance criteria

- [ ] List shows complete, not-printed entries for the chosen Cairo day, oldest first by default; opens on today; other days selectable — tested.
- [ ] Sort dropdown switches oldest / newest first by entry time, kept while switching days — tested.
- [ ] ~~Marking printed from the list (T-025) removes the entry; setting it back returns it~~ **Changed (2026-12-25):** an entry marked printed from the list stays with the printed badge and can be set back there; it leaves on a page refresh or a day change; one printed on another screen leaves at once (D2-52) — tested.
- [ ] «تمت طباعة الكل» marks every not-printed entry of the chosen day, and «رجوع الكل لـ «لم تُطبع»» sets back only the rows still shown as printed; both only after confirming (D2-51) — tested.
- [ ] An entry with several photos stays until all are printed, with the number printed on its row; marking all marks every photo, and setting all back leaves photos printed earlier (D2-51, D2-53) — tested.
- [ ] Entries changed by someone else meanwhile are skipped, and the message shows how many were changed and skipped — tested.
- [ ] A day with nothing ready shows the empty list — tested.
- [ ] The list updates live — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-25** — Entries with several photos (steps 10 – 12). Requested by the user. Specs: PRD 02 D2-51 – D2-53; design-system.md DS-39.
- **2026-12-25** — Added the two buttons that change the whole list, with their confirmations and messages (steps 7, 9), and the empty list (step 8); a printed row now stays until a refresh or a day change (step 6). Requested by the user. Specs: PRD 02 D2-51, D2-52; architecture.md §4, §5; design-system.md DS-38. The action for several entries is in T-025 step 11.
- **2026-12-16** — Added the sort dropdown; oldest first stays the default; the order is by the time the data was entered (`entries.created_at`) (step 3). Specs: PRD 02 D2-18, D2-45; design-system.md DS-24.

