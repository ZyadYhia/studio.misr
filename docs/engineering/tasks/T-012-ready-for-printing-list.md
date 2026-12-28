# T-012 — "Ready for Printing" List

| | |
|---|---|
| Status | To do |
| Last groomed | 2026-12-28 |
| Type | Feature |
| Depends on | T-011, T-025 |
| Related | T-013 (search, the other place the print-status action appears; it tests setting back from search into this list) |
| References | PRD 00 D14; PRD 02 D2-15, D2-18, D2-41, D2-42, D2-45, D2-51 – D2-56; PRD 03 permission table ("Mark printed / set back to not printed"); architecture.md §4 "Ready for printing", "Print status URLs", §5 (time), §6; schema.md `entries`, `photo_numbers`; design-system.md §5 status colours, DS-24, DS-37 – DS-41; TDR-018 |
| Design | [Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) — screen designs canvas, added 2026-12-17. **Every state:** [T-012 · جاهز للطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T012) — screens by task (each state, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). **Changed 2026-12-25:** the buttons that change the whole list, their confirmations and messages, and the empty list were added to all three. Approved by the user on 2026-12-25. **Changed again 2026-12-25 (D2-53):** entries with several photos (partly printed row, photo dialog); approved by the user on 2026-12-25. **Changed 2026-12-28 (D2-56):** the day under the time of a customer entered on another day, no future day in the date field, and the line under the title without «الأقدم أولاً», on all three canvases; Approved by the user on 2026-12-28. |

## WHAT — the problem

Staff can't see which entries are ready for printing: those that have all their photo numbers and aren't printed yet, day by day (PRD 02 D2-15, D2-18).

Marking printed / not printed was split out to T-025 on 2026-12-12; this list shows that action on each row.

**Added (2026-12-25, requested by the user):** when a whole day has been printed, pressing "printed" row by row is slow. Staff need one button that marks the whole list printed, and one that sets it back to not printed (PRD 02 D2-51).

## WHY — why it matters, and why now

Knowing what still has to be printed is part of PRD 00 D14's definition of success. Without the list, staff would have to search entry by entry to find what is ready.

It comes now in the build order because T-013 (added 2026-12-28) and T-014 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Staff see, day by day, the entries that are ready for printing, oldest first by default (sort dropdown, 2026-12-16), and mark them printed from the list with T-025's action, one by one or all at once (D2-51); ~~a printed entry leaves the list.~~ **Changed (2026-12-25):** a row marked printed here stays until the page refreshes or the day changes, then leaves the list (D2-52).

### Scope

In:
- The "ready for printing" list with its day switcher.
- The T-025 print-status control on each row.
- The buttons «تمت طباعة الكل» and «رجوع الكل لـ «لم تُطبع»» with their confirmations and result messages (D2-51, DS-38), and the empty list (added 2026-12-25).
- Live updates of the list.
- What the print-status routes built in T-025 send back to the screen (step 13; added 2026-12-28).

Out:
- The print-status action itself, for one entry or several at once, `print_events` and its activity log (T-025).
- The print-status filter in search (T-013).

### Data changes

None. Reads `entries` and `photo_numbers` (schema.md).

### Steps

1. **Access:** permission "Mark printed / set back to not printed" (staff, owner, super admin), the same permission the menu uses for this list (T-021); the "عميل" account has no access and receives no broadcasts.
2. **Which entries** (D2-15, D2-18): entries that have all their photo numbers (`photo_numbers` count = `photos_expected`) and are **not printed**, for the chosen day. An entry belongs to the Cairo day it **became ready**: the day of its latest `photo_numbers.created_at` (D2-41).
3. **Day by day** (D2-18): opens on **today** (Cairo day, architecture.md §5); the staff member can switch to another day (e.g. yesterday). Sorted **oldest first** by default. **Changed 2026-12-16:** the order is by the time the data was entered (`entries.created_at`), and a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" lets staff switch it; oldest first stays the default here (D2-18, the exception to D2-45). The choice is kept while switching days and returns to oldest first when the screen is opened again.
4. **Row content:** photo number(s), name, time, the status badge and the mark-printed control from T-025. **Added (2026-12-28):** extra info under the name (D2-56 a) and, for an entry entered on another day than the chosen one, that day under the time (D2-56 b). As the design shows: the number not printed next to the page title, printed rows dimmed, and the note under the table.
5. **Layers** (architecture.md §6): Form Request (day + permission) → controller → service contract → `EntryRepository` query; rows returned as output DTOs.
6. **Live updates** (TDR-018): the list refreshes on entries-channel events (entry becomes complete, marked printed or set back), through the T-007 hook. **Added (2026-12-28):** the events are `entry.created` (an entry saved with all its numbers), `photo_number.added` and `print_status.changed`. **Added (2026-12-25, D2-52):** the server's list holds not-printed entries only; the page keeps the rows **this user marked printed on this screen**, in their place with the printed badge and the version the action returned, until the page refreshes or another day is chosen. A reload started by a live update must not drop them. An entry printed on another screen leaves the list at once.
7. **Change the whole list** (added 2026-12-25, D2-51, DS-38): «تمت طباعة الكل» sends the ID and version of every not-printed row in the list of the chosen day; «رجوع الكل لـ «لم تُطبع»» sends those of the rows still shown as printed (step 6). Each opens its AlertDialog with the number of customers, which follows the list while the dialog is open; the rows sent are those in the list when it is confirmed, and at zero the dialog closes (added 2026-12-28, D2-56 f); nothing is sent before it is confirmed, and «إلغاء» changes nothing. Both call T-025's action for several entries (T-025 step 11). The toast shows the number changed and, when there are any, the number skipped; skipped rows are reloaded with their latest data. The first button is disabled when nothing is left to mark; the second shows only while there are rows marked printed.
8. **Empty list** (added 2026-12-25, D2-52, DS-38): when the chosen day has no rows, the empty state replaces the table.
9. Tests: Pest for the list query (complete + not printed, chosen Cairo day by the last photo number's time — e.g. saved yesterday, completed today → today's list, oldest first by `entries.created_at` by default, newest first when chosen), day switching (sort kept), permissions; Vitest for the list; Playwright for: entry becomes ready → staff marks printed → ~~it leaves the list → set back to not printed → it returns~~ **(changed 2026-12-25)** it stays with the printed badge → set back from the list → marked again → page refreshed → it is gone ~~→ set back from search → it returns~~ **(moved to T-013 on 2026-12-28: search isn't built yet; here Pest checks that an entry set back is in the list of its day again)**. **Added (2026-12-25):** Vitest for both buttons (shown / disabled, number in the dialog, cancel sends nothing, only the rows shown are sent, toast with and without skipped), rows kept through a live reload and dropped on a day change, and the empty list; Playwright for: mark all → confirm → all printed → set all back → confirm → all not printed.

**Added (2026-12-25, PRD 02 D2-53) — entries with several photos:**

10. A row whose photos are only partly printed is **not printed**: it stays in the list, also after a refresh, with «طُبع 1 من 3» under its badge. The control on a row with several photos opens T-025's photo dialog. Step 2's "not printed" means "not all photos printed".
11. «تمت طباعة الكل» marks every photo not printed yet, with no dialog. «رجوع الكل لـ «لم تُطبع»» sends, for each row shown as printed, only the photo numbers **this user marked on this screen**; partly printed rows are not included. The page keeps those photo numbers together with the rows it keeps (step 6).
12. Tests: Pest for the list query with a partly printed entry; Vitest for the partly printed row, the dialog opening for several photos only, and what each button sends (a photo printed earlier is not set back); Playwright for: 3 photos → untick 2 → save → row stays with «طُبع 1 من 3» → refresh → still there → mark all → printed.

**Added (2026-12-17, T-021):** the route `/entries/ready` (name `entries.ready`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

**Added (2026-12-28, grooming):**

13. **What the print-status routes send back** (architecture.md §4 "Print status URLs"): `PrintStatusController::update()` flashes the entry's latest `PrintStatusData` after a save and after a refused old version; `updateMany()` also gives the latest `PrintStatusData` of each entry skipped (`PrintStatusesChangedData`). The page updates the rows it keeps from it. `PrintControl` and `PrintedPhotosDialog` don't tell the page today whether a change was saved or refused; the page must know, because it keeps only rows it really marked (step 6).
14. **A printed row someone else changed** (D2-56 e): refused with the T-025 warning toast; the row stays with its latest status and version. In a whole-list set-back it is skipped and updated the same way.
15. **Days** (D2-56 c, d): the day is in the page's address, and today is the default. A wrong or future date opens today, in the Form Request, the way `ListWaitingEntriesRequest` leaves out a wrong value; the date field doesn't offer a day after today. At midnight `useNewDayReload` moves a list open on today to the new day and the kept rows leave; a list open on another day stays on it.
16. **Whole-list change that fails or changes nothing** (D2-56 g, h, DS-38): on a network or server error the confirmation stays open with the red alert; when every entry was skipped, a warning toast gives only the number skipped.
17. **Access check:** the placeholder's `can:` middleware is replaced by the Form Request with `EntryPolicy::markPrinted()` (architecture.md §4, §6).
18. Tests: Pest for the day under the time (entered yesterday, ready today), extra info 2 when extra info 1 is empty, a wrong and a future date, and what both routes flash (saved, refused, skipped); Vitest for the number following the list in the open confirmation and closing at zero, the failed save, everyone skipped, a kept row updated after a refusal, and midnight on today and on another day. `tests/Feature/Navigation/NavigationTest.php` uses this screen as its placeholder example: it moves to a screen that is still a placeholder.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Which day an entry belongs to** (open question 1): the Cairo day it **became ready**, i.e. the day its last photo number was added (the latest `photo_numbers.created_at` of the entry), not the day it was saved. Recorded in PRD 02 D2-41.

Decided with the user on 2026-12-25:

- **What "set all back" covers:** only the rows marked printed that are still shown in the list, not everything printed that day. Recorded in PRD 02 D2-51.
- **How long a printed row stays:** until the page refreshes or the day changes, as the design shows; the task said it leaves at once. Recorded in PRD 02 D2-52.
- **Confirmation:** both buttons ask first, with the number of customers. Recorded in PRD 02 D2-51, design-system.md DS-38.
- **Someone else changed an entry meanwhile:** it is skipped, the rest are changed, and the message gives both numbers. Recorded in PRD 02 D2-51, architecture.md §5.

Decided with the user on 2026-12-28 while grooming:

- **Row and page:** the waiting list's extra info rule, the day under the time when it isn't the chosen day, no future days, a wrong date opens today, and what happens at midnight. Recorded in PRD 02 D2-56 a – d, design-system.md DS-38.
- **A printed row someone else changed** stays with its latest data. Recorded in PRD 02 D2-56 e.
- **Whole-list confirmation:** its number follows the list and it closes at zero; it stays open when the save fails; a warning when everyone was skipped. Recorded in PRD 02 D2-56 f – h, design-system.md DS-38.
- **Setting back from search** is tested in T-013, which now depends on this task. Recorded in step 9 and T-013.
- **The server sends the latest print status back with every change**, instead of the page asking for its kept rows. Recorded in architecture.md §4 "Print status URLs".
- **«الأقدم أولاً» leaves the line under the title.** Recorded in design-system.md DS-38.

## Open questions (answer before starting)

None. The design changes of 2026-12-25 were approved by the user the same day; those of 2026-12-28 were approved by the user on 2026-12-28 (see Design).

## Acceptance criteria

- [ ] List shows complete, not-printed entries for the chosen Cairo day, oldest first by default; opens on today; other days selectable — tested.
- [ ] Sort dropdown switches oldest / newest first by entry time, kept while switching days — tested.
- [ ] ~~Marking printed from the list (T-025) removes the entry; setting it back returns it~~ **Changed (2026-12-25):** an entry marked printed from the list stays with the printed badge and can be set back there; it leaves on a page refresh or a day change; one printed on another screen leaves at once (D2-52) — tested.
- [ ] «تمت طباعة الكل» marks every not-printed entry of the chosen day, and «رجوع الكل لـ «لم تُطبع»» sets back only the rows still shown as printed; both only after confirming (D2-51) — tested.
- [ ] An entry with several photos stays until all are printed, with the number printed on its row; marking all marks every photo, and setting all back leaves photos printed earlier (D2-51, D2-53) — tested.
- [ ] Entries changed by someone else meanwhile are skipped, and the message shows how many were changed and skipped — tested.
- [ ] A day with nothing ready shows the empty list — tested.
- [ ] The list updates live — tested.
- [ ] A row shows its extra info, and the day under the time when it was entered on another day than the chosen one (D2-56 a, b) — tested.
- [ ] No future day can be chosen, a wrong or future date opens today, and at midnight a list open on today moves to the new day (D2-56 c, d) — tested.
- [ ] A printed row that someone else changed stays with its latest data after the refusal, and can then be set back (D2-56 e) — tested.
- [ ] The confirmation's number follows the list, confirming changes the rows shown then, and it closes at zero (D2-56 f) — tested.
- [ ] A whole-list change that fails keeps the confirmation open with the alert; when everyone was skipped, a warning gives the number skipped (D2-56 g, h) — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-28** — Groomed: steps 13 – 18 and five acceptance criteria added, setting back from search moved to T-013 (see the grooming log). Specs: PRD 02 D2-55, D2-56; architecture.md §4; design-system.md DS-38; TDR-018.
- **2026-12-25** — Entries with several photos (steps 10 – 12). Requested by the user. Specs: PRD 02 D2-51 – D2-53; design-system.md DS-39.
- **2026-12-25** — Added the two buttons that change the whole list, with their confirmations and messages (steps 7, 9), and the empty list (step 8); a printed row now stays until a refresh or a day change (step 6). Requested by the user. Specs: PRD 02 D2-51, D2-52; architecture.md §4, §5; design-system.md DS-38. The action for several entries is in T-025 step 11.
- **2026-12-16** — Added the sort dropdown; oldest first stays the default; the order is by the time the data was entered (`entries.created_at`) (step 3). Specs: PRD 02 D2-18, D2-45; design-system.md DS-24.

## Grooming log

### 2026-12-28

- Baseline: planned on 2026-12-25 (commit `ec091b3`).
- Stale since baseline: the live events now have names, and an entry can be ready as soon as it is created. T-025, T-036, T-037 and T-039 are Done; no decision this task cites was removed.
- Code checked: exists and fits: `PrintStatusServiceContract::changeMany()`, `PUT /entries/print-status`, `EntryPolicy::markPrinted()`, `Permission::MarkPrinted`, the `Entry::printed()` scope, `ShowsPrintStatus` and `PrintStatusData`, `SortOrder`, `PrintControl`, `PrintedPhotosDialog`, `PrintStatusBadge`, `PartlyPrinted`, `useLiveReload`, `useNewDayReload`, `dayText()` of the waiting list, `app.display_timezone`. Differs: `PrintStatusController::update()` sent no version back, though step 6 relies on it, and `updateMany()` gives only the number skipped. Missing, built here: the list query, its Form Request, controller, DTO, page and translations.
- Impact on current code: `routes/web.php`; `EntryRepository` and its contract; `PrintStatusController`, `PrintStatusService`, `PrintStatusesChangedData`, `resources/js/types/global.d.ts` and `tests/Feature/Entries/PrintStatusTest.php` (it checks the exact flashed data); `PrintControl`, `PrintedPhotosDialog` and their tests; `dayText()` (typed for the waiting list, now used by two screens); `tests/Feature/Navigation/NavigationTest.php`; `lang/{ar,en}`; generated TypeScript types. No migration.
- Decided with the user: see "Decided with the user on 2026-12-28" above.
- Still open: none. The design change of 2026-12-28 was approved by the user the same day.
- Result: Ready to build.
